import { useEffect, useMemo, useState } from 'react'
import {
  Container, Row, Col, Card,
  Form, Button, Table,
  Toast, ToastContainer
} from 'react-bootstrap'

export default function App() {
 const initialProducts = useMemo(() => [], []);

  // State untuk list produk
  const [products, setProducts] = useState(initialProducts);

  // State untuk form input
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState(''); // BARU
  const [category, setCategory] = useState(''); // BARU
  const [releaseDate, setReleaseDate] = useState(''); // BARU
  const [stock, setStock] = useState(0); // BARU
  const [isActive, setIsActive] = useState(true); // BARU

  // State untuk error, editing, dan toast (tetap sama)
  const [errors, setErrors] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastVariant, setToastVariant] = useState('success');
  
  // Ganti keseluruhan fungsi validate() yang lama dengan yang ini

const validate = () => {
  const newErrors = {};
  const trimmedName = name.trim();

  // 1. Validasi Nama Produk
  if (!trimmedName) {
    newErrors.name = 'Nama Produk wajib diisi.';
  } else if (trimmedName.length > 100) {
    newErrors.name = 'Nama Produk maksimal 100 karakter.';
  } else {
    // Cek duplikasi (logic ini diubah sedikit untuk menggunakan `products`)
    const isDuplicate = products.some(
      (p) => p.name.toLowerCase() === trimmedName.toLowerCase() && p.id !== editingId
    );
    if (isDuplicate) {
      newErrors.name = 'Nama Produk sudah ada.';
    }
  }

  // 2. Validasi Deskripsi
  if (description.trim().length > 0 && description.trim().length < 20) {
    newErrors.description = 'Deskripsi minimal 20 karakter.';
  } else if (description.length > 200) { // Menambahkan batas maksimal dari form
    newErrors.description = 'Deskripsi maksimal 200 karakter.';
  }

  // 3. Validasi Harga
  if (!price) {
    newErrors.price = 'Harga wajib diisi.';
  } else if (isNaN(price) || Number(price) <= 0) {
    newErrors.price = 'Harga harus berupa angka dan lebih dari 0.';
  }

  // 4. Validasi Kategori
  if (!category) {
    newErrors.category = 'Kategori wajib dipilih.';
  }

  // 5. Validasi Tanggal Rilis
  if (!releaseDate) {
    newErrors.releaseDate = 'Tanggal rilis wajib diisi.';
  } else if (new Date(releaseDate) > new Date()) {
    newErrors.releaseDate = 'Tanggal rilis tidak boleh di masa depan.';
  }

  // 6. Validasi Stok
  if (stock === '' || isNaN(stock) || Number(stock) < 0) {
    newErrors.stock = 'Stok harus berupa angka dan minimal 0.';
  }

  return newErrors;
};


  
 // Ganti fungsi resetForm()
const resetForm = () => {
  setName('');
  setDescription('');
  setPrice('');
  setCategory('');
  setReleaseDate('');
  setStock(0);
  setIsActive(true);
  setErrors({});
  setEditingId(null);
};

// Ganti fungsi handleSubmit()
const handleSubmit = (e) => {
  e.preventDefault();
  const validationErrors = validate();
  setErrors(validationErrors);

  if (Object.keys(validationErrors).length > 0) {
    showToastMsg('Periksa kembali input Anda.', 'danger');
    return;
  }

  const productData = {
    name: name.trim(),
    description: description.trim(),
    price: Number(price),
    category,
    releaseDate,
    stock: Number(stock),
    isActive,
  };

  if (editingId === null) {
    // Tambah Produk Baru
    setProducts([{ id: Date.now(), ...productData }, ...products]);
    showToastMsg('Produk berhasil ditambahkan.', 'success');
  } else {
    // Update Produk
    setProducts(
      products.map((p) =>
        p.id === editingId ? { ...p, ...productData } : p
      )
    );
    showToastMsg('Produk berhasil diperbarui.', 'success');
  }

  resetForm();
};


// Ganti fungsi handleEdit()
const handleEdit = (product) => {
  setEditingId(product.id);
  setName(product.name);
  setDescription(product.description || '');
  setPrice(product.price);
  setCategory(product.category);
  setReleaseDate(product.releaseDate);
  setStock(product.stock);
  setIsActive(product.isActive);
  setErrors({}); // Bersihkan error saat mulai edit
};

// Ganti fungsi handleDelete(), kita hanya perlu mengubah `setCategories` menjadi `setProducts`
const handleDelete = (id) => {
  const target = products.find((p) => p.id === id);
  if (!target) return;
  const ok = window.confirm(`Hapus Produk "${target.name}"?`);
  if (!ok) return;

  setProducts(products.filter((p) => p.id !== id));
  if (editingId === id) resetForm(); // Reset form jika yang dihapus sedang diedit
  showToastMsg('Produk berhasil dihapus.', 'success');
};
  

  // Tambahkan ini setelah semua useState di dalam function App()

// Efek untuk memuat data dari localStorage saat komponen pertama kali render
useEffect(() => {
  const storedProducts = localStorage.getItem('products');
  if (storedProducts) {
    setProducts(JSON.parse(storedProducts));
  }
}, []); // Array dependensi kosong agar hanya berjalan sekali

// Efek untuk menyimpan data ke localStorage setiap kali `products` berubah
useEffect(() => {
  // Kita tidak menyimpan saat initial load pertama kali (jika products masih kosong)
  // Ini opsional, tapi mencegah penimpaan localStorage dengan array kosong jika ada race condition
  if (products.length > 0 || localStorage.getItem('products')) {
      localStorage.setItem('products', JSON.stringify(products));
  }
}, [products]); // Berjalan setiap kali state `products` berubah



  const descriptionCount = `${description.length}/200`
  const isEditing = editingId !== null
  
  return (
    <Container className="py-4">
      <Row>
        <Col lg={5}>
          <Card className="mb-4">
            <Card.Header as="h5">
              {isEditing ? 'Edit Produk' : 'Tambah Produk'}
            </Card.Header>
            {/* Ganti seluruh isi di dalam <Card.Body> pada form tambah/edit */}
<Card.Body>
  <Form onSubmit={handleSubmit} noValidate>
    {/* Nama Produk - sedikit modifikasi */}
    <Form.Group className="mb-3" controlId="productName">
      <Form.Label>Nama Produk</Form.Label>
      <Form.Control
        type="text"
        placeholder="Contoh: Kemeja Flanel"
        value={name}
        onChange={(e) => {
          setName(e.target.value);
          if (errors.name) setErrors({ ...errors, name: null });
        }}
        isInvalid={!!errors.name}
        maxLength={100}
        required
      />
      <Form.Control.Feedback type="invalid">
        {errors.name}
      </Form.Control.Feedback>
    </Form.Group>

    {/* Deskripsi - sedikit modifikasi */}
    <Form.Group className="mb-3" controlId="productDescription">
      <Form.Label>Deskripsi</Form.Label>
      <Form.Control
        as="textarea"
        rows={3}
        placeholder="Tulis deskripsi produk (minimal 20 karakter)"
        value={description}
        onChange={(e) => {
          setDescription(e.target.value);
          if (errors.description) setErrors({ ...errors, description: null });
        }}
        isInvalid={!!errors.description}
        maxLength={200}
      />
      <Form.Control.Feedback type="invalid">
        {errors.description}
      </Form.Control.Feedback>
    </Form.Group>

    {/* Harga - FIELD BARU */}
    <Form.Group className="mb-3" controlId="productPrice">
      <Form.Label>Harga</Form.Label>
      <Form.Control
        type="number"
        placeholder="Contoh: 150000"
        value={price}
        onChange={(e) => {
          setPrice(e.target.value);
          if (errors.price) setErrors({ ...errors, price: null });
        }}
        isInvalid={!!errors.price}
        required
      />
      <Form.Control.Feedback type="invalid">
        {errors.price}
      </Form.Control.Feedback>
    </Form.Group>

    {/* Kategori - FIELD BARU */}
    <Form.Group className="mb-3" controlId="productCategory">
      <Form.Label>Kategori</Form.Label>
      <Form.Select
        value={category}
        onChange={(e) => {
          setCategory(e.target.value);
          if (errors.category) setErrors({ ...errors, category: null });
        }}
        isInvalid={!!errors.category}
        required
      >
        <option value="">Pilih Kategori...</option>
        <option value="Elektronik">Elektronik</option>
        <option value="Pakaian">Pakaian</option>
        <option value="Makanan">Makanan</option>
      </Form.Select>
      <Form.Control.Feedback type="invalid">
        {errors.category}
      </Form.Control.Feedback>
    </Form.Group>
    
    {/* Tanggal Rilis - FIELD BARU */}
    <Form.Group className="mb-3" controlId="productReleaseDate">
      <Form.Label>Tanggal Rilis</Form.Label>
      <Form.Control
        type="date"
        value={releaseDate}
        onChange={(e) => {
          setReleaseDate(e.target.value);
          if (errors.releaseDate) setErrors({ ...errors, releaseDate: null });
        }}
        isInvalid={!!errors.releaseDate}
        required
      />
      <Form.Control.Feedback type="invalid">
        {errors.releaseDate}
      </Form.Control.Feedback>
    </Form.Group>

    {/* Stok Tersedia - FIELD BARU */}
    <Form.Group className="mb-3" controlId="productStock">
      <Form.Label>Stok Tersedia: {stock}</Form.Label>
      <Form.Range
        min="0"
        max="1000" // Batas wajar
        step="1"
        value={stock}
        onChange={(e) => {
          setStock(e.target.value);
          if (errors.stock) setErrors({ ...errors, stock: null });
        }}
        isInvalid={!!errors.stock}
      />
       <Form.Control.Feedback type="invalid">
        {errors.stock}
      </Form.Control.Feedback>
    </Form.Group>

    {/* Produk Aktif - FIELD BARU */}
    <Form.Group className="mb-3" controlId="productIsActive">
      <Form.Check
        type="switch"
        label="Produk Aktif (tampilkan di toko)"
        checked={isActive}
        onChange={(e) => setIsActive(e.target.checked)}
      />
    </Form.Group>

    {/* Tombol Submit & Batal (tetap sama) */}
    <div className="d-flex gap-2">
      <Button type="submit" variant={isEditing ? 'primary' : 'success'}>
        {isEditing ? 'Simpan Perubahan' : 'Tambah Produk'}
      </Button>
      {isEditing && (
        <Button type="button" variant="secondary" onClick={resetForm}>
          Batal
        </Button>
      )}
    </div>
  </Form>
</Card.Body>
          </Card>
        </Col>
        <Col lg={7}>
          <Card>
            <Card.Header as="h5">Daftar Produk</Card.Header>
            <Card.Body className="p-0">
             {/* Ganti seluruh isi dari <Table> ... </Table> */}
<Table striped bordered hover responsive className="mb-0">
  <thead>
    <tr>
      <th style={{ width: 50 }} className="text-center">#</th>
      <th>Nama Produk</th>
      <th>Harga</th>
      <th>Kategori</th>
      <th>Stok</th>
      <th>Status</th>
      <th style={{ width: 120 }} className="text-center">Aksi</th>
    </tr>
  </thead>
  <tbody>
    {products.length === 0 ? (
      <tr>
        <td colSpan="7" className="text-center py-4 text-muted">
          Belum ada data Produk.
        </td>
      </tr>
    ) : (
      products.map((product, idx) => (
        <tr key={product.id}>
          <td className="text-center">{idx + 1}</td>
          <td>{product.name}</td>
          <td>
            {new Intl.NumberFormat('id-ID', {
              style: 'currency',
              currency: 'IDR',
              minimumFractionDigits: 0,
            }).format(product.price)}
          </td>
          <td>{product.category}</td>
          <td>{product.stock}</td>
          <td>{product.isActive ? 'Aktif' : 'Tidak Aktif'}</td>
          <td className="text-center">
            <div className="d-flex justify-content-center gap-2">
              <Button
                size="sm"
                variant="warning"
                onClick={() => handleEdit(product)}
              >
                Edit
              </Button>
              <Button
                size="sm"
                variant="danger"
                onClick={() => handleDelete(product.id)}
              >
                Hapus
              </Button>
            </div>
          </td>
        </tr>
      ))
    )}
  </tbody>
</Table>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      {/* Toast Notification */}
      <ToastContainer position="top-end" className="p-3">
        <Toast
          onClose={() => setShowToast(false)}
          show={showToast}
          delay={3000}
          autohide
          bg={toastVariant}
        >
          <Toast.Header closeButton>
            <strong className="me-auto">Notifikasi</strong>
            <small>Baru saja</small>
          </Toast.Header>
          <Toast.Body className={toastVariant === 'danger' ? 'text-white' : ''}>
            {toastMessage}
          </Toast.Body>
        </Toast>
      </ToastContainer>
    </Container>
  )
}