/**
 * ProductList — shows a filterable list of products.
 * Supports filtering by company when a companyId prop is provided.
 */
import { useState, useEffect } from 'react';
import { productApi, companyApi } from '../services/api';
import ProductForm from './ProductForm';

const PRICING_BADGE = {
    'Freemium': 'badge-green',
    'Subscription': 'badge-purple',
    'Usage-based': 'badge-amber',
    'One-time': 'badge-blue',
};

export default function ProductList({ companyId, onToast }) {
    const [products, setProducts] = useState([]);
    const [companies, setCompanies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [editTarget, setEditTarget] = useState(null);

    async function fetchProducts() {
        setLoading(true);
        setError('');
        try {
            const params = companyId ? { company_id: companyId } : { limit: 200 };
            const { data } = await productApi.getAll(params);
            setProducts(data);
        } catch {
            setError('Failed to load products.');
        } finally {
            setLoading(false);
        }
    }

    async function fetchCompanies() {
        try {
            const { data } = await companyApi.getAll(1, 200);
            setCompanies(data.items);
        } catch { /* silent */ }
    }

    useEffect(() => {
        fetchProducts();
        if (!companyId) fetchCompanies();
    }, [companyId]);

    async function handleDelete(id, name) {
        if (!confirm(`Delete product "${name}"?`)) return;
        try {
            await productApi.delete(id);
            onToast?.('Product deleted', 'success');
            fetchProducts();
        } catch {
            onToast?.('Failed to delete product', 'error');
        }
    }

    function handleEdit(product) {
        setEditTarget(product);
        setShowForm(true);
    }

    function handleFormClose(didSave) {
        setShowForm(false);
        setEditTarget(null);
        if (didSave) {
            fetchProducts();
            onToast?.(editTarget ? 'Product updated!' : 'Product created!', 'success');
        }
    }

    function getCompanyName(cid) {
        return companies.find(c => c.id === cid)?.name ?? `Company #${cid}`;
    }

    return (
        <div>
            {/* Header */}
            <div className="page-header">
                <div>
                    <h1 className="page-title">{companyId ? 'Products' : 'All Products'}</h1>
                    <p className="page-subtitle">{products.length} product{products.length !== 1 ? 's' : ''}</p>
                </div>
                <button
                    className="btn btn-primary"
                    onClick={() => { setEditTarget(null); setShowForm(true); }}
                >
                    ＋ Add Product
                </button>
            </div>

            {error && <div className="error-box">⚠ {error}</div>}
            {loading && <div className="spinner" />}

            {!loading && !error && (
                products.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-icon">📦</div>
                        <div className="empty-title">No products yet</div>
                        <div className="empty-desc">Click "Add Product" to create your first product.</div>
                    </div>
                ) : (
                    <div className="grid grid-3">
                        {products.map(p => (
                            <div className="product-card" key={p.id}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                                    <div>
                                        <div className="product-name">{p.name}</div>
                                        {!companyId && (
                                            <div style={{ fontSize: '0.78rem', color: 'var(--color-muted)', marginBottom: '0.25rem' }}>
                                                🏢 {getCompanyName(p.company_id)}
                                            </div>
                                        )}
                                    </div>
                                    <div style={{ display: 'flex', gap: '0.3rem' }}>
                                        <button className="btn btn-ghost btn-sm btn-icon" onClick={() => handleEdit(p)} title="Edit">✏️</button>
                                        <button className="btn btn-danger btn-sm btn-icon" onClick={() => handleDelete(p.id, p.name)} title="Delete">🗑</button>
                                    </div>
                                </div>

                                <div className="product-desc">{p.description}</div>

                                {p.target_audience && (
                                    <div style={{ fontSize: '0.78rem', color: 'var(--color-muted)', marginBottom: '0.4rem' }}>
                                        🎯 <strong>Audience:</strong> {p.target_audience}
                                    </div>
                                )}

                                {p.key_features && (
                                    <div className="product-features" style={{ marginBottom: '0.6rem' }}>
                                        ⚡ {p.key_features}
                                    </div>
                                )}

                                {p.pricing_model && (
                                    <span className={`badge ${PRICING_BADGE[p.pricing_model] || 'badge-purple'}`}>
                                        {p.pricing_model}
                                    </span>
                                )}
                            </div>
                        ))}
                    </div>
                )
            )}

            {showForm && (
                <ProductForm
                    product={editTarget}
                    defaultCompanyId={companyId}
                    companies={companies.length ? companies : undefined}
                    onClose={handleFormClose}
                />
            )}
        </div>
    );
}
