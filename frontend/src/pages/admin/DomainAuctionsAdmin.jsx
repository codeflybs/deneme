import React, { useEffect, useState } from "react";
import api from "../../api";
import { toast } from "sonner";
import { Card, CardContent } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table";
import { Gavel, RefreshCcw, Clock, TrendingUp } from "lucide-react";

function describeError(err) {
  const data = err?.response?.data;
  if (!data) return err?.message || "Unbekannter Fehler";
  if (typeof data === "string") return data;
  if (typeof data?.detail === "string") return data.detail;
  if (Array.isArray(data?.detail)) {
    return data.detail.map((d) => d?.msg || JSON.stringify(d)).join(", ");
  }
  try { return JSON.stringify(data); } catch { return "Unbekannter Fehler"; }
}

export default function DomainAuctionsAdmin() {
  const [auctions, setAuctions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get("/domain-auctions");
      setAuctions(res.data || []);
    } catch (err) {
      toast.error("Fehler beim Laden: " + describeError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6" data-testid="admin-domain-auctions">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">
            <Gavel size={13} /> Domain Marketplace
          </div>
          <h1 className="mt-3 text-3xl font-bold">Domain Auktionen</h1>
          <p className="text-muted-foreground">Live-Auktionen, Sofortkäufe und Transferpauschalen verwalten.</p>
        </div>
        <Button variant="outline" size="sm" onClick={load} data-testid="auctions-refresh">
          <RefreshCcw className="h-4 w-4 mr-2" /> Neu laden
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-5">
            <p className="text-xs uppercase tracking-wider text-slate-500">Aktive Auktionen</p>
            <p className="mt-2 text-3xl font-bold">{auctions.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs uppercase tracking-wider text-slate-500">Höchstes Gebot</p>
            <p className="mt-2 text-3xl font-bold">CHF {auctions.reduce((m, a) => Math.max(m, a.currentBid || 0), 0).toLocaleString("de-CH")}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs uppercase tracking-wider text-slate-500">Transferpauschale</p>
            <p className="mt-2 text-3xl font-bold">CHF 49</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-10 text-center text-slate-500">Auktionen werden geladen…</div>
          ) : auctions.length === 0 ? (
            <div className="p-10 text-center text-slate-500">Keine aktiven Auktionen.</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Domain</TableHead>
                  <TableHead>Kategorie</TableHead>
                  <TableHead>Aktuelles Gebot</TableHead>
                  <TableHead>Sofortkauf</TableHead>
                  <TableHead>Gebote</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Referenz</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {auctions.map((a) => (
                  <TableRow key={a.id || a.domain} data-testid={`auction-row-${a.id || a.domain}`}>
                    <TableCell className="font-mono font-semibold">{a.domain}</TableCell>
                    <TableCell>{a.category}</TableCell>
                    <TableCell className="font-semibold">CHF {Number(a.currentBid || 0).toLocaleString("de-CH")}</TableCell>
                    <TableCell>CHF {Number(a.buyNow || 0).toLocaleString("de-CH")}</TableCell>
                    <TableCell><span className="inline-flex items-center gap-1"><TrendingUp size={14} /> {a.bids || 0}</span></TableCell>
                    <TableCell>
                      <Badge variant={a.status === "live" ? "default" : "secondary"} className="uppercase">
                        <span className="inline-flex items-center gap-1"><Clock size={12} /> {a.status}</span>
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-xs">{a.reference || "—"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
