"use client";

import * as React from "react";
import { CheckCircle2, Clock, Percent, Save, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  markCommissionPaidAction,
  updateCommercialRuleAction,
} from "@/app/actions";
import {
  formatMAD,
  type ClientRecord,
  type CommissionRecord,
  type CommissionType,
  type SafeUser,
} from "@/lib/types";

export function AdminCommissionsClient({
  commissions,
  clients,
  commercials,
}: {
  commissions: CommissionRecord[];
  clients: ClientRecord[];
  commercials: SafeUser[];
}) {
  const [isPending, startTransition] = React.useTransition();
  const [rules, setRules] = React.useState<
    Record<string, { type: CommissionType; value: number }>
  >(() =>
    Object.fromEntries(
      commercials.map((c) => [
        c.id,
        { type: c.commissionType, value: c.commissionValue },
      ])
    )
  );

  const clientMap = new Map(clients.map((c) => [c.id, c]));
  const commercialMap = new Map(commercials.map((c) => [c.id, c]));

  const pendingTotal = commissions
    .filter((c) => c.status === "PENDING")
    .reduce((sum, c) => sum + c.amount, 0);
  const paidTotal = commissions
    .filter((c) => c.status === "PAID")
    .reduce((sum, c) => sum + c.amount, 0);

  const handleMarkPaid = (id: string) => {
    startTransition(async () => {
      await markCommissionPaidAction(id);
    });
  };

  const handleSaveRule = (userId: string) => {
    const rule = rules[userId];
    if (!rule) return;
    startTransition(async () => {
      await updateCommercialRuleAction({
        userId,
        commissionType: rule.type,
        commissionValue: rule.value,
      });
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">
          Moteur de Commissions &amp; Équipe
        </h1>
        <p className="text-sm text-muted-foreground">
          Configurez les taux de commission par commercial et validez les
          paiements.
        </p>
      </div>

      {/* Summary KPIs */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Total en attente de paiement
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
              Total payé aux commerciaux
            </CardTitle>
            <Wallet className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-extrabold">{formatMAD(paidTotal)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Commercial Rules Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Percent className="h-4 w-4 text-primary" />
            Règles de Commission par Commercial
          </CardTitle>
          <CardDescription>
            Appliquées automatiquement lorsqu&apos;un client passe au statut
            Signé / Payé.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {commercials.map((c) => {
            const rule = rules[c.id] || {
              type: c.commissionType,
              value: c.commissionValue,
            };
            return (
              <div
                key={c.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-border p-4"
              >
                <div>
                  <p className="text-sm font-bold">{c.name}</p>
                  <p className="text-xs text-muted-foreground">{c.email}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={rule.type}
                    onChange={(e) =>
                      setRules((prev) => ({
                        ...prev,
                        [c.id]: {
                          ...rule,
                          type: e.target.value as CommissionType,
                        },
                      }))
                    }
                    className="h-9 rounded-md border border-input bg-transparent px-3 text-xs font-medium"
                  >
                    <option value="PERCENTAGE">Pourcentage (%)</option>
                    <option value="FIXED">Montant Fixe (MAD)</option>
                  </select>
                  <Input
                    type="number"
                    className="w-28 h-9 text-sm"
                    value={rule.value}
                    onChange={(e) =>
                      setRules((prev) => ({
                        ...prev,
                        [c.id]: {
                          ...rule,
                          value: Number(e.target.value) || 0,
                        },
                      }))
                    }
                  />
                  <Button
                    size="sm"
                    disabled={isPending}
                    onClick={() => handleSaveRule(c.id)}
                  >
                    <Save className="mr-1.5 h-3.5 w-3.5" />
                    Enregistrer
                  </Button>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Commissions Ledger */}
      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle className="text-base">
            Historique des Commissions ({commissions.length})
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Client</TableHead>
                <TableHead>Commercial</TableHead>
                <TableHead>Montant Deal</TableHead>
                <TableHead>Commission</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {commissions.map((com) => {
                const client = clientMap.get(com.clientId);
                const commercial = commercialMap.get(com.commercialId);
                return (
                  <TableRow key={com.id}>
                    <TableCell className="font-semibold">
                      {client?.companyName || "—"}
                    </TableCell>
                    <TableCell>{commercial?.name || "—"}</TableCell>
                    <TableCell>
                      {client ? formatMAD(client.dealAmount) : "—"}
                    </TableCell>
                    <TableCell className="font-bold text-[#4d6b00] dark:text-primary">
                      {formatMAD(com.amount)}
                    </TableCell>
                    <TableCell>
                      {com.status === "PAID" ? (
                        <Badge className="bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-50">
                          Payée{" "}
                          {com.paidAt
                            ? `(${new Date(com.paidAt).toLocaleDateString("fr-FR")})`
                            : ""}
                        </Badge>
                      ) : (
                        <Badge className="bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-50">
                          En attente
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {com.status === "PENDING" ? (
                        <Button
                          size="sm"
                          disabled={isPending}
                          onClick={() => handleMarkPaid(com.id)}
                        >
                          <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
                          Marquer Payée
                        </Button>
                      ) : (
                        <span className="text-xs text-muted-foreground">
                          Réglée
                        </span>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}

