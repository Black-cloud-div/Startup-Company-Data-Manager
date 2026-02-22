/**
 * CompanyDetail page — shows full company info + its products.
 */
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { companyApi } from '../services/api';
import ProductList from '../components/ProductList';
import CompanyForm from '../components/CompanyForm';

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

export default function CompanyDetail({ onToast }) {
    const { id } = useParams();
    const navigate = useNavigate();

    const [company, setCompany] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showEdit, setShowEdit] = useState(false);

    async function fetchCompany() {
        setLoading(true);
        setError('');
        try {
            const { data } = await companyApi.getById(id);
            setCompany(data);
        } catch (err) {
            if (err.response?.status === 404) {
                setError('Company not found.');
            } else {
                setError('Failed to load company details.');
            }
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => { fetchCompany(); }, [id]);

    async function handleDelete() {
        if (!confirm(`Permanently delete "${company?.name}"?`)) return;
        try {
            await companyApi.delete(id);
            onToast?.('Company deleted', 'success');
            navigate('/companies');
        } catch {
            onToast?.('Failed to delete company', 'error');
        }
    }

    if (loading) return <div className="spinner" />;
    if (error) return (
        <div style={{ textAlign: 'center', marginTop: '4rem' }}>
            <div className="error-box" style={{ display: 'inline-flex' }}>⚠ {error}</div>
            <div style={{ marginTop: '1rem' }}>
                <button className="btn btn-ghost" onClick={() => navigate('/companies')}>← Back to Companies</button>
            </div>
        </div>
    );

    return (
        <div>
            {/* Back navigation */}
            <button
                className="btn btn-ghost btn-sm"
                onClick={() => navigate('/companies')}
                style={{ marginBottom: '1.5rem' }}
            >
                ← Back to Companies
            </button>

            {/* Company Header */}
            <div className="card" style={{ marginBottom: '1.5rem' }}>
                <div className="detail-header">
                    <div className="detail-icon" style={{ fontSize: '1.75rem' }}>
                        {company.industry === 'FinTech' ? '💳'
                            : company.industry === 'HealthTech' ? '🏥'
                                : company.industry === 'EdTech' ? '🎓'
                                    : company.industry === 'CleanTech' ? '♻️'
                                        : '🤖'}
                    </div>
                    <div style={{ flex: 1. }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                            <h1 className="page-title" style={{ fontSize: '1.5rem' }}>{company.name}</h1>
                            {company.industry && (
                                <span className={`badge ${industryBadgeClass(company.industry)}`}>{company.industry}</span>
                            )}
                        </div>
                        {company.tagline && (
                            <p style={{ fontStyle: 'italic', color: 'var(--color-muted)', marginTop: '0.3rem' }}>
                                "{company.tagline}"
                            </p>
                        )}
                        <div className="detail-meta">
                            {company.founded_year && <span className="meta-item">📅 Founded {company.founded_year}</span>}
                            {company.employee_count && <span className="meta-item">👥 {company.employee_count} employees</span>}
                            {company.headquarters && <span className="meta-item">📍 {company.headquarters}</span>}
                            {company.website_url && (
                                <a href={company.website_url} target="_blank" rel="noreferrer" className="meta-item">
                                    🌐 Website
                                </a>
                            )}
                        </div>
                    </div>

                    {/* Actions */}
                    <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0 }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => setShowEdit(true)}>✏️ Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={handleDelete}>🗑 Delete</button>
                    </div>
                </div>

                {company.description && (
                    <div className="card-body">{company.description}</div>
                )}
            </div>

            {/* Stats */}
            <div className="stats-bar" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))' }}>
                <div className="stat-card">
                    <div className="stat-value">{company.products?.length ?? 0}</div>
                    <div className="stat-label">Products</div>
                </div>
                <div className="stat-card">
                    <div className="stat-value">{company.founded_year ?? '—'}</div>
                    <div className="stat-label">Founded</div>
                </div>
                <div className="stat-card">
                    <div className="stat-value">{company.employee_count ?? '—'}</div>
                    <div className="stat-label">Employees</div>
                </div>
            </div>

            {/* Products Section */}
            <ProductList companyId={Number(id)} onToast={onToast} />

            {/* Edit Modal */}
            {showEdit && (
                <CompanyForm
                    company={company}
                    onClose={(saved) => {
                        setShowEdit(false);
                        if (saved) {
                            fetchCompany();
                            onToast?.('Company updated!', 'success');
                        }
                    }}
                />
            )}
        </div>
    );
}
