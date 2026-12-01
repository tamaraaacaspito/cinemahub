import React, { useState } from "react";
import Navbar from "../../components/Navbar";
import Card from "../../components/Card";
import Button from "../../components/Button";
import Modal from "../../components/Modal";
import { MIS_ENTRADAS } from "../../data/mock";

export default function MisEntradas() {
  const [selectedTicket, setSelectedTicket] = useState(null);

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <Navbar />

      <main className="pt-20 pb-space-xl max-w-5xl mx-auto px-space-md lg:px-margin">
        <div className="mb-space-xl">
          <span className="font-label-sm text-secondary uppercase tracking-wider">
            Billetera Digital
          </span>
          <h1 className="font-headline-lg text-headline-lg text-on-surface">
            Mis Entradas
          </h1>
          <p className="font-body-md text-on-surface-variant mt-1">
            Presenta el código QR en el ingreso de la sala y en dulcería.
          </p>
        </div>

        <div className="flex flex-col gap-space-md">
          {MIS_ENTRADAS.map((ticket) => (
            <Card
              key={ticket.id}
              className="border border-outline-variant/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-space-lg"
            >
              <div className="flex items-center gap-space-md">
                <img
                  src={ticket.posterUrl}
                  alt={ticket.pelicula}
                  className="w-20 h-28 object-cover rounded-lg shadow-md"
                />
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-space-xs">
                    <span className="font-label-sm text-on-surface-variant">
                      {ticket.id}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full font-label-sm text-[11px] ${
                        ticket.estado === "Vigente"
                          ? "bg-secondary/20 text-secondary"
                          : "bg-surface-container-high text-on-surface-variant"
                      }`}
                    >
                      {ticket.estado}
                    </span>
                  </div>
                  <h2 className="font-headline-sm text-headline-sm text-on-surface">
                    {ticket.pelicula}
                  </h2>
                  <p className="font-body-sm text-on-surface-variant">
                    {ticket.sala} • {ticket.fecha} • {ticket.hora}
                  </p>
                  <p className="font-label-sm text-on-surface">
                    Asientos: {ticket.asientos.join(", ")}
                  </p>
                </div>
              </div>

              <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-space-sm">
                <span className="font-headline-sm text-secondary tabular-nums">
                  S/ {ticket.total.toFixed(2)}
                </span>
                <Button
                  variant={ticket.estado === "Vigente" ? "primary" : "surface"}
                  onClick={() => setSelectedTicket(ticket)}
                >
                  <span className="material-symbols-outlined text-[18px]">
                    qr_code_2
                  </span>
                  <span>Ver Pase QR</span>
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </main>

      <Modal
        open={Boolean(selectedTicket)}
        onClose={() => setSelectedTicket(null)}
        title={selectedTicket?.pelicula || ""}
        subtitle={`${selectedTicket?.sala} • ${selectedTicket?.fecha} ${selectedTicket?.hora}`}
      >
        {selectedTicket && (
          <div className="flex flex-col items-center text-center gap-space-md">
            <div className="w-48 h-48 rounded-xl bg-on-surface p-space-md flex items-center justify-center">
              <span className="material-symbols-outlined text-[120px] text-surface">
                qr_code_2
              </span>
            </div>
            <div>
              <p className="font-label-lg text-on-surface">
                {selectedTicket.codigoQr}
              </p>
              <p className="font-body-sm text-on-surface-variant mt-1">
                Asientos: {selectedTicket.asientos.join(", ")}
              </p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
