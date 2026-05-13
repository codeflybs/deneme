import React, { useEffect, useState } from "react";
import api from "../../api";
import { toast } from "sonner";
import { Card, CardContent } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../../components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table";
import { Eye, RefreshCcw } from "lucide-react";

const STATUS_OPTIONS = [
  { value: "pending", label: "Ausstehend", tone: "secondary" },
  { value: "in_progress", label: "In Bearbeitung", tone: "default" },
  { value: "paid", label: "Bezahlt", tone: "default" },
  { value: "active", label: "Aktiv", tone: "default" },
  { value: "cancelled", label: "Storniert", tone: "outline" },
  { value: "declined", label: "Abgelehnt", tone: "destructive" },
  { value: "expired", label: "Abgelaufen", tone: "outline" },
];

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

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => { fetchOrders(); }, []);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await api.get("/admin/orders");
      setOrders(res.data);
    } catch (err) {
      toast.error("Fehler beim Laden: " + describeError(err));
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    setUpdatingId(orderId);
    try {
      await api.patch(`/admin/orders/${orderId}`, { status });
      toast.success("Bestellung aktualisiert");
      await fetchOrders();
      if (selected?.id === orderId) {
        setSelected((s) => (s ? { ...s, status } : s));
      }
    } catch (err) {
      toast.error("Fehler beim Aktualisieren: " + describeError(err));
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64 text-slate-500">Bestellungen werden geladen…</div>;
  }

  return (
    <div className="space-y-6" data-testid="admin-orders">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Bestellungen</h1>
          <p className="text-muted-foreground">Verwalten Sie Kundenbestellungen</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={fetchOrders} data-testid="orders-refresh">
            <RefreshCcw className="h-4 w-4 mr-2" /> Neu laden
          </Button>
          <Badge variant="secondary" className="text-lg px-3 py-1">{orders.length} Bestellungen</Badge>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          {orders.length === 0 ? (
            <div className="p-10 text-center text-slate-500">Es liegen aktuell keine Bestellungen vor.</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Bestellung #</TableHead>
                  <TableHead>Kunde</TableHead>
                  <TableHead>Produkt</TableHead>
                  <TableHead>Laufzeit</TableHead>
                  <TableHead>Gesamt</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Datum</TableHead>
                  <TableHead>Aktionen</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order) => (
                  <TableRow key={order.id} data-testid={`order-row-${order.id}`}>
                    <TableCell className="font-mono text-xs">#{order.id?.slice(0, 8)}</TableCell>
                    <TableCell className="font-medium">{order.userName || "—"}</TableCell>
                    <TableCell>{order.productName || "—"}</TableCell>
                    <TableCell>{order.duration === "monthly" ? "Monatlich" : "Jährlich"}</TableCell>
                    <TableCell className="font-semibold">CHF {Number(order.total || 0).toFixed(2)}</TableCell>
                    <TableCell>
                      <Select
                        value={order.status}
                        onValueChange={(value) => updateOrderStatus(order.id, value)}
                        disabled={updatingId === order.id}
                      >
                        <SelectTrigger className="w-40" data-testid={`status-select-${order.id}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {STATUS_OPTIONS.map((o) => (
                            <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>{new Date(order.createdAt).toLocaleDateString("de-DE")}</TableCell>
                    <TableCell>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelected(order)}
                        data-testid={`order-view-${order.id}`}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Bestellung #{selected?.id?.slice(0, 8)}</DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-3 text-sm">
              <div className="flex justify-between border-b pb-2">
                <span className="text-slate-500">Kunde</span>
                <span className="font-semibold">{selected.userName || "—"}</span>
              </div>
              <div className="flex justify-between border-b pb-2">
                <span className="text-slate-500">Produkt</span>
                <span className="font-semibold">{selected.productName || "—"}</span>
              </div>
              <div className="flex justify-between border-b pb-2">
                <span className="text-slate-500">Laufzeit</span>
                <span>{selected.duration === "monthly" ? "Monatlich" : "Jährlich"}</span>
              </div>
              <div className="flex justify-between border-b pb-2">
                <span className="text-slate-500">Menge</span>
                <span>{selected.quantity}</span>
              </div>
              <div className="flex justify-between border-b pb-2">
                <span className="text-slate-500">Gesamt</span>
                <span className="font-bold">CHF {Number(selected.total || 0).toFixed(2)}</span>
              </div>
              <div className="flex justify-between border-b pb-2">
                <span className="text-slate-500">Erstellt</span>
                <span>{new Date(selected.createdAt).toLocaleString("de-DE")}</span>
              </div>
              <div className="space-y-2 pt-2">
                <p className="text-xs uppercase tracking-wider text-slate-500">Status ändern</p>
                <div className="flex flex-wrap gap-2">
                  {STATUS_OPTIONS.map((o) => (
                    <Button
                      key={o.value}
                      size="sm"
                      variant={selected.status === o.value ? "default" : "outline"}
                      onClick={() => updateOrderStatus(selected.id, o.value)}
                      disabled={updatingId === selected.id}
                      data-testid={`detail-status-${o.value}`}
                    >
                      {o.label}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
