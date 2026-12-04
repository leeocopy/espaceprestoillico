import { CalendarClock } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { readDemoDb } from "@/lib/demo-store";
import { MEETING_TYPE_LABELS } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function CommercialAppointmentsPage() {
  const user = await requireUser("COMMERCIAL");
  const db = readDemoDb();

  const myClients = db.clients.filter((c) => c.commercialId === user.id);
  const myClientMap = new Map(myClients.map((c) => [c.id, c]));
  const adminMap = new Map(db.users.map((u) => [u.id, u]));

  const myRdvs = db.appointments
    .filter((a) => myClientMap.has(a.clientId))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Mes RDV</h1>
        <p className="text-sm text-muted-foreground">
          Suivi des rendez-vous réservés pour vos prospects avec les
          Co-Fondateurs.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Rendez-vous planifiés ({myRdvs.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {myRdvs.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              Aucun rendez-vous planifié pour vos prospects.
            </p>
          ) : (
            myRdvs.map((rdv) => {
              const client = myClientMap.get(rdv.clientId);
              const admin = adminMap.get(rdv.assignedAdminId);
              return (
                <div
                  key={rdv.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-border p-4"
                >
                  <div className="space-y-1">
                    <p className="text-sm font-bold">{rdv.title}</p>
                    <p className="text-xs text-muted-foreground">
                      <strong>{client?.companyName}</strong> •{" "}
                      {MEETING_TYPE_LABELS[rdv.meetingType]} • Pris en charge
                      par{" "}
                      <span className="font-semibold text-foreground">
                        {admin?.name}
                      </span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">
                      <CalendarClock className="mr-1.5 h-3.5 w-3.5 text-primary" />
                      {new Date(rdv.date).toLocaleString("fr-FR", {
                        day: "2-digit",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </Badge>
                    <Badge
                      variant={rdv.completed ? "secondary" : "default"}
                      className="text-[11px]"
                    >
                      {rdv.completed ? "Terminé" : "Planifié"}
                    </Badge>
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>
    </div>
  );
}

