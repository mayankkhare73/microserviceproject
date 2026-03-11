'use client';

import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  Alert,
} from '@mui/material';
import { fetchProducts, fetchOrdersWithProducts, Order, Product } from '@/lib/api';
import { ORDER_API } from '@/lib/api';

export default function OrdersSection() {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [orderForm, setOrderForm] = useState({
    productId: '',
    quantity: 1,
    customerName: '',
    customerEmail: '',
  });
  const [dialogOpen, setDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = () => {
    fetchProducts().then(setProducts);
    fetchOrdersWithProducts().then(setOrders);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${ORDER_API}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderItems: [{ productId: orderForm.productId, quantity: orderForm.quantity }],
          customerName: orderForm.customerName,
          customerEmail: orderForm.customerEmail,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || data.error || `Request failed (${res.status})`);
      }
      loadData();
      setDialogOpen(false);
      setOrderForm({ productId: '', quantity: 1, customerName: '', customerEmail: '' });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to create order';
      setError(
        msg.includes('fetch') || msg.includes('Failed to fetch')
          ? 'Cannot connect to Order Service. Ensure Product Service (port 3001) and Order Service (port 3002) are running.'
          : msg
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h5" fontWeight="bold">
          Orders
        </Typography>
        <Button variant="contained" onClick={() => setDialogOpen(true)}>
          Create Order
        </Button>
      </Box>

      <Paper elevation={2} sx={{ overflow: 'hidden' }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: 'grey.100' }}>
                <TableCell><strong>Order ID</strong></TableCell>
                <TableCell><strong>Customer</strong></TableCell>
                <TableCell><strong>Products</strong></TableCell>
                <TableCell><strong>Total</strong></TableCell>
                <TableCell><strong>Status</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {orders.map((o) => (
                <TableRow key={o.id} hover>
                  <TableCell>{o.id.slice(0, 8)}...</TableCell>
                  <TableCell>{o.customerName} ({o.customerEmail})</TableCell>
                  <TableCell>
                    {o.products?.map((p) => p.name).join(', ') || o.orderItems.map((i) => `Qty: ${i.quantity}`).join(', ')}
                  </TableCell>
                  <TableCell>${o.totalAmount}</TableCell>
                  <TableCell>{o.status}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        {orders.length === 0 && (
          <Box py={4} textAlign="center">
            <Typography color="text.secondary">
              No orders yet. Create a product first, then create an order. Ensure both services are running.
            </Typography>
          </Box>
        )}
      </Paper>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <form onSubmit={handleSubmit}>
          <DialogTitle>Create Order</DialogTitle>
          <DialogContent>
            <TextField
              select
              fullWidth
              label="Product"
              required
              value={orderForm.productId}
              onChange={(e) => setOrderForm((f) => ({ ...f, productId: e.target.value }))}
              margin="dense"
              SelectProps={{ native: true }}
            >
              <option value="">Select product</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>{p.name} - ${p.price}</option>
              ))}
            </TextField>
            <TextField fullWidth label="Quantity" type="number" required value={orderForm.quantity} onChange={(e) => setOrderForm((f) => ({ ...f, quantity: Number(e.target.value) }))} margin="dense" />
            <TextField fullWidth label="Customer Name" required value={orderForm.customerName} onChange={(e) => setOrderForm((f) => ({ ...f, customerName: e.target.value }))} margin="dense" />
            <TextField fullWidth label="Customer Email" type="email" required value={orderForm.customerEmail} onChange={(e) => setOrderForm((f) => ({ ...f, customerEmail: e.target.value }))} margin="dense" />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={loading}>Create</Button>
          </DialogActions>
        </form>
      </Dialog>

      <Snackbar
        open={!!error}
        autoHideDuration={6000}
        onClose={() => setError(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="error" onClose={() => setError(null)}>{error}</Alert>
      </Snackbar>
    </Box>
  );
}
