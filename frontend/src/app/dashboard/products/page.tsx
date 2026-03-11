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
import { fetchProducts, Product } from '@/lib/api';
import { PRODUCT_API } from '@/lib/api';

export default function ProductsSection() {
  const [products, setProducts] = useState<Product[]>([]);
  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    price: 0,
    sku: '',
    stockQuantity: 0,
    category: '',
  });
  const [dialogOpen, setDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadProducts = () => {
    fetchProducts().then(setProducts);
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${PRODUCT_API}/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productForm),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || data.error || `Request failed (${res.status})`);
      }
      loadProducts();
      setDialogOpen(false);
      setProductForm({ name: '', description: '', price: 0, sku: '', stockQuantity: 0, category: '' });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to create product';
      setError(
        msg.includes('fetch') || msg.includes('Failed to fetch')
          ? 'Cannot connect to Product Service. Ensure it is running on port 3001.'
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
          Products
        </Typography>
        <Button variant="contained" onClick={() => setDialogOpen(true)}>
          Create Product
        </Button>
      </Box>

      <Paper elevation={2} sx={{ overflow: 'hidden' }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: 'grey.100' }}>
                <TableCell><strong>Name</strong></TableCell>
                <TableCell><strong>SKU</strong></TableCell>
                <TableCell><strong>Price</strong></TableCell>
                <TableCell><strong>Stock</strong></TableCell>
                <TableCell><strong>Category</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {products.map((p) => (
                <TableRow key={p.id} hover>
                  <TableCell>{p.name}</TableCell>
                  <TableCell>{p.sku}</TableCell>
                  <TableCell>${p.price}</TableCell>
                  <TableCell>{p.stockQuantity}</TableCell>
                  <TableCell>{p.category}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        {products.length === 0 && (
          <Box py={4} textAlign="center">
            <Typography color="text.secondary">
              No products yet. Create one to get started. Ensure Product Service (port 3001) is running.
            </Typography>
          </Box>
        )}
      </Paper>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <form onSubmit={handleSubmit}>
          <DialogTitle>Create Product</DialogTitle>
          <DialogContent>
            <TextField fullWidth label="Name" required value={productForm.name} onChange={(e) => setProductForm((f) => ({ ...f, name: e.target.value }))} margin="dense" />
            <TextField fullWidth label="Description" value={productForm.description} onChange={(e) => setProductForm((f) => ({ ...f, description: e.target.value }))} margin="dense" />
            <TextField fullWidth label="Price" type="number" required value={productForm.price || ''} onChange={(e) => setProductForm((f) => ({ ...f, price: Number(e.target.value) }))} margin="dense" />
            <TextField fullWidth label="SKU" required value={productForm.sku} onChange={(e) => setProductForm((f) => ({ ...f, sku: e.target.value }))} margin="dense" />
            <TextField fullWidth label="Stock" type="number" required value={productForm.stockQuantity || ''} onChange={(e) => setProductForm((f) => ({ ...f, stockQuantity: Number(e.target.value) }))} margin="dense" />
            <TextField fullWidth label="Category" value={productForm.category} onChange={(e) => setProductForm((f) => ({ ...f, category: e.target.value }))} margin="dense" />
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
