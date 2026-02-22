/**
 * CompanyList — displays a paginated grid of company cards.
 * Each card shows key info, industry badge, and action buttons.
 */
import { useState, useEffect } from 'react';
import { companyApi } from '../services/api';
import CompanyForm from './CompanyForm';
import { useNavigate } from 'react-router-dom';

function industryBadgeClass(industry = '') {
    const map = {
        'FinTech': 'badge-fintech',
        'HealthTech': 'badge-healthtech',
        'EdTech': 'badge-edtech',
        'CleanTech': 'badge-cleantech',
        'AI & SaaS': 'badge-ai-saas',
    };
    return map[industry] || 'badge-purple';
}

export default function CompanyList({ onToast }) {
    const navigate = useNavigate();

    const [companies, setCompanies] = useState([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const PAGE_SIZE = 6;

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [editTarget, setEditTarget] = useState(null);

    const totalPages = Math.ceil(total / PAGE_SIZE);

    async function fetchCompanies(p = page) {
        setLoading(true);
        setError('');
        try {
            const { data } = await companyApi.getAll(p, PAGE_SIZE);
            setCompanies(data.items);
            setTotal(data.total);
        } catch {
            setError('Failed to load companies. Make sure the backend is running.');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => { fetchCompanies(page); }, [page]);

    async function handleDelete(id, name) {
        if (!confirm(`Delete "${name}"? This will also delete all its products.`)) return;
        try {
            await companyApi.delete(id);
            onToast?.('Company deleted successfully', 'success');
            fetchCompanies(page);
        } catch {
            onToast?.('Failed to delete company', 'error');
        }
    }

    function handleEdit(company) {
        setEditTarget(company);
        setShowForm(true);
    }

    function handleFormClose(didSave) {
        setShowForm(false);
        setEditTarget(null);
        if (didSave) {
            fetchCompanies(page);
            onToast?.(editTarget ? 'Company updated!' : 'Company created!', 'success');
        }
    }

    return (
        <div>
            {/* Header */}
            <div className="page-header">
                <div>
                    <h1 className="page-title">Companies</h1>
                    <p className="page-subtitle">{total} startup companies in the database</p>
                </div>
                <button className="btn btn-primary" onClick={() => { setEditTarget(null); setShowForm(true); }}>
                    ＋ Add Company
                </button>
            </div>

            {/* Error */}
            {error && <div className="error-box">⚠ {error}</div>}

            {/* Loading */}
            {loading && <div className="spinner" />}

            {/* Grid */}
            {!loading && !error && (
                <>
                    {companies.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-icon">🏢</div>
                            <div className="empty-title">No companies yet</div>
                            <div className="empty-desc">Click "Add Company" to create your first startup.</div>
                        </div>
                    ) : (
                        <div className="grid grid-2">
                            {companies.map((c) => (
                                <div className="card" key={c.id}>
                                    <div className="card-header">
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <div className="card-title" style={{ marginBottom: '0.3rem' }}>{c.name}</div>
                                            <span className={`badge ${industryBadgeClass(c.industry)}`}>{c.industry}</span>
                                        </div>
                                        <div style={{ display: 'flex', gap: '0.4rem', flexShrink: 0 }}>
                                            <button
                                                className="btn btn-ghost btn-sm"
                                                onClick={() => navigate(`/companies/${c.id}`)}
                                                title="View details"
                                            >👁</button>
                                            <button
                                                className="btn btn-ghost btn-sm"
                                                onClick={() => handleEdit(c)}
                                                title="Edit"
                                            >✏️</button>
                                            <button
                                                className="btn btn-danger btn-sm"
                                                onClick={() => handleDelete(c.id, c.name)}
                                                title="Delete"
                                            >🗑</button>
                                        </div>
                                    </div>

                                    {/* Tagline */}
                                    {c.tagline && (
                                        <p style={{ fontStyle: 'italic', fontSize: '0.85rem', color: 'var(--color-muted)', marginBottom: '0.6rem' }}>
                                            "{c.tagline}"
                                        </p>
                                    )}

                                    <div className="card-body" style={{ marginBottom: '0.75rem' }}>
                                        {c.description?.slice(0, 140)}
                                        {c.description?.length > 140 ? '…' : ''}
                                    </div>

                                    {/* Meta */}
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', fontSize: '0.8rem', color: 'var(--color-muted-2)' }}>
                                        {c.founded_year && <span>📅 Founded {c.founded_year}</span>}
                                        {c.employee_count && <span>👥 {c.employee_count} employees</span>}
                                        {c.headquarters && <span>📍 {c.headquarters}</span>}
                                        <span>📦 {c.products?.length ?? 0} product{c.products?.length !== 1 ? 's' : ''}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="pagination">
                            <button className="page-btn" disabled={page === 1} onClick={() => setPage(p => p - 1)}>‹</button>
                            {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
                                <button
                                    key={n}
                                    className={`page-btn ${n === page ? 'current' : ''}`}
                                    onClick={() => setPage(n)}
                                >{n}</button>
                            ))}
                            <button className="page-btn" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>›</button>
                        </div>
                    )}
                </>
            )}

            {/* Modal Form */}
            {showForm && (
                <CompanyForm
                    company={editTarget}
                    onClose={handleFormClose}
                />
            )}
        </div>
    );
}
