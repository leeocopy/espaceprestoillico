import { Clock, Wallet } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { readDemoDb } from "@/lib/demo-store";
import { formatMAD } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default async function CommercialCommissionsPage() {
  const user = await requireUser("COMMERCIAL");
  const db = readDemoDb();

  const myCommissions = db.commissions.filter(
    (c) => c.commercialId === user.id
  );
  const clientMap = new Map(db.clients.map((c) => [c.id, c]));

  const pendingTotal = myCommissions
    .filter((c) => c.status === "PENDING")
    .reduce((sum, c) => sum + c.amount, 0);
  const paidTotal = myCommissions
    .filter((c) => c.status === "PAID")
    .reduce((sum, c) => sum + c.amount, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">
          Mon Portefeuille Commissions
        </h1>
        <p className="text-sm text-muted-foreground">
          Votre règle actuelle :{" "}
          <strong>
            {user.commissionType === "PERCENTAGE"
              ? `${user.commissionValue}% du montant signé`
              : `${formatMAD(user.commissionValue)} fixe par client signé`}
          </strong>
          .
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              En attente de versement
            </CardTitle>
            <Clock className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-extrabold">{formatMAD(pendingTotal)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Total payé / encaissé
            </CardTitle>
            <Wallet className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-extrabold">{formatMAD(paidTotal)}</p>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle className="text-base">Historique</CardTitle>
          <CardDescription>
            Chaque deal validé en Signé / Payé apparaît automatiquement ici.
          </CardDescription>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Client</TableHead>
                <TableHead>Montant Deal</TableHead>
                <TableHead>Ma Commission</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {myCommissions.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="py-8 text-center text-sm text-muted-foreground"
                  >
                    Aucune commission enregistrée pour le moment.
                  </TableCell>
                </TableRow>
              ) : (
                myCommissions.map((com) => {
                  const client = clientMap.get(com.clientId);
                  return (
                    <TableRow key={com.id}>
                      <TableCell className="font-semibold">
                        {client?.companyName || "—"}
                      </TableCell>
                      <TableCell>
                        {client ? formatMAD(client.dealAmount) : "—"}
                      </TableCell>
                      <TableCell className="font-bold text-[#4d6b00] dark:text-primary">
                        {formatMAD(com.amount)}
                      </TableCell>
                      <TableCell>
                        {com.status === "PAID" ? (
                          <Badge className="bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-50">
                            Payée
                          </Badge>
                        ) : (
                          <Badge className="bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-50">
                            En attente
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(com.paidAt || com.createdAt).toLocaleDateString(
                          "fr-FR"
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}

