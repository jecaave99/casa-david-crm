<?php

namespace App\Mail;

use App\Models\Donacion;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

class DonacionRecibidaMail extends Mailable
{
    public function __construct(public Donacion $donacion)
    {
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Recibimos tu donación - Casa David',
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.donacion-recibida',
        );
    }
}