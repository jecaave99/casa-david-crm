<?php

namespace App\Mail;

use App\Models\Recibo;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Attachment;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

class DonacionConfirmadaMail extends Mailable
{
    // $conRecibo guarda si el donante pidió recibo (por defecto sí).
    public function __construct(public Recibo $recibo, public bool $conRecibo = true)
    {
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: '¡Gracias por ser Amigo de Casa David!',
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.donacion-confirmada',
        );
    }

    // Adjunta el recibo en PDF solo si el donante lo pidió.
    public function attachments(): array
    {
        // Sin recibo pedido, la lista de adjuntos va vacía.
        if (! $this->conRecibo) {
            return [];
        }

        $pdf = Pdf::loadView('recibos.pdf', ['recibo' => $this->recibo])
            ->setPaper('letter', 'portrait');

        return [
            Attachment::fromData(
                fn () => $pdf->output(),
                $this->recibo->numero . '.pdf'
            )->withMime('application/pdf'),
        ];
    }
}