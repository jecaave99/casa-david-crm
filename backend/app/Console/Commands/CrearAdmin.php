<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;

class CrearAdmin extends Command
{
    protected $signature = 'usuario:crear {nombre} {correo} {--password=}';

    protected $description = 'Crea un usuario administrador del panel';

    public function handle(): int
    {
        $correo = strtolower(trim($this->argument('correo')));

        if (! filter_var($correo, FILTER_VALIDATE_EMAIL)) {
            $this->error('El correo no es válido.');

            return self::FAILURE;
        }

        if (User::where('email', $correo)->exists()) {
            $this->error('Ya existe un usuario con ese correo.');

            return self::FAILURE;
        }

        $password = $this->option('password') ?: $this->secret('Contraseña (mínimo 8 caracteres)');

        if (strlen((string) $password) < 8) {
            $this->error('La contraseña debe tener al menos 8 caracteres.');

            return self::FAILURE;
        }

        $usuario = new User([
            'name' => trim($this->argument('nombre')),
            'email' => $correo,
            'password' => $password,
        ]);
        $usuario->rol = 'admin';
        $usuario->save();

        $this->info("Usuario administrador creado: {$correo}");

        return self::SUCCESS;
    }
}