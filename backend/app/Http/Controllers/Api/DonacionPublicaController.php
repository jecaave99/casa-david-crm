<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Mail\DonacionRecibidaMail;
use App\Models\Donacion;
use App\Models\Donante;
use App\Models\MetodoPago;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\Rule;

class DonacionPublicaController extends Controller
{
    // POST /api/donaciones  (público: lo usa la landing)
    // Guarda al donante (si ya existe su correo, se reutiliza) y la donación en estado pendiente.
    public function store(Request $request): JsonResponse
    {
        $pideRecibo = $request->boolean('solicita_recibo');

        $datos = $request->validate([
            'tipo_persona' => ['required', Rule::in(['particular', 'empresa'])],
            'nombre' => ['required', 'string', 'max:255'],
            'correo' => ['required', 'email', 'regex:/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/', 'max:255'],
            // Si pide recibo, todos los datos son obligatorios.
            'telefono' => [Rule::requiredIf($pideRecibo), 'nullable', 'string', 'max:20'],
            'ciudad' => [Rule::requiredIf($pideRecibo), 'nullable', 'string', 'max:255'],
            'idioma' => ['nullable', Rule::in(['en', 'es'])],
            'monto' => ['required', 'numeric', 'gt:0', 'max:9999999999.99'],
            'metodo_pago_id' => ['required', 'integer', Rule::exists('metodos_pago', 'id')->where('activo', true)],
            'solicita_recibo' => ['nullable', Rule::in(['true', 'false', '1', '0'])],
            'tipo_documento' => [Rule::requiredIf($pideRecibo), 'nullable', Rule::in(['identidad', 'rtn', 'pasaporte', 'otro'])],
            'numero_documento' => [Rule::requiredIf($pideRecibo), 'nullable', 'string', 'max:20'],
            'direccion' => [Rule::requiredIf($pideRecibo), 'nullable', 'string', 'max:255'],
            // El comprobante es obligatorio solo cuando se paga por transferencia.
            'comprobante' => [
                Rule::requiredIf(fn () => MetodoPago::where('id', $request->input('metodo_pago_id'))
                    ->where('tipo', 'transferencia')->exists()),
                'file', 'mimes:jpg,jpeg,png,pdf', 'max:5120',
            ],
            'utm_source' => ['nullable', 'string', 'max:255'],
            'utm_medium' => ['nullable', 'string', 'max:255'],
            'utm_campaign' => ['nullable', 'string', 'max:255'],
        ]);

        $donacion = DB::transaction(function () use ($request, $datos, $pideRecibo) {
            $donante = Donante::firstOrCreate(
                ['correo' => $datos['correo']],
                [
                    'tipo_persona' => $datos['tipo_persona'],
                    'nombre' => $datos['nombre'],
                    'idioma' => $datos['idioma'] ?? 'es',
                ]
            );

            // Se completan solo los datos que el donante todavía no tenía; nunca se sobrescriben.
            $nuevos = [
                'telefono' => $datos['telefono'] ?? null,
                'ciudad' => $datos['ciudad'] ?? null,
                'direccion' => $pideRecibo ? ($datos['direccion'] ?? null) : null,
                'tipo_documento' => $pideRecibo ? ($datos['tipo_documento'] ?? null) : null,
                'numero_documento' => $pideRecibo ? ($datos['numero_documento'] ?? null) : null,
            ];
            $completar = [];
            foreach ($nuevos as $campo => $valor) {
                if (empty($donante->{$campo}) && ! empty($valor)) {
                    $completar[$campo] = $valor;
                }
            }
            if ($completar) {
                $donante->update($completar);
            }

            // Se guarda en la carpeta privada (storage/app/private/comprobantes) con nombre aleatorio.
            $ruta = $request->hasFile('comprobante')
                ? $request->file('comprobante')->store('comprobantes')
                : null;

            return Donacion::create([
                'donante_id' => $donante->id,
                'metodo_pago_id' => $datos['metodo_pago_id'],
                'monto' => $datos['monto'],
                'moneda' => 'HNL',
                'estado' => 'pendiente',
                'comprobante_ruta' => $ruta,
                'solicita_recibo' => $pideRecibo,
                'utm_source' => $datos['utm_source'] ?? null,
                'utm_medium' => $datos['utm_medium'] ?? null,
                'utm_campaign' => $datos['utm_campaign'] ?? null,
            ]);
        });

        // Primer correo: se manda en cada donación, sea un donante nuevo o uno que ya donó antes.
        // Si falla el envío, la donación ya quedó registrada y solo se anota el error.
        try {
            Mail::to($donacion->donante->correo)->send(new DonacionRecibidaMail($donacion));
        } catch (\Throwable $e) {
            Log::warning('No se pudo enviar el correo de donación recibida: ' . $e->getMessage());
        }

        return response()->json(['mensaje' => 'Donación registrada.', 'id' => $donacion->id], 201);
    }
}