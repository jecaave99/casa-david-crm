<?php

namespace App\Mail;

use App\Models\Recibo;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

class DonacionConfirmadaMail extends Mailable
{
    public function __construct(public Recibo $recibo)
    {
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Tu donación fue confirmada - Casa David',
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.donacion-confirmada',
        );
    }
}