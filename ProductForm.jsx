/**
 * ProductForm — modal for creating and editing products.
 * When defaultCompanyId is provided (from company detail page),
 * the company selector is pre-filled and locked.
 */
import { useState, useEffect } from 'react';
import { productApi, companyApi } from '../services/api';

const PRICING_MODELS = ['Freemium', 'Subscription', 'Usage-based', 'One-time', 'Enterprise'];

const EMPTY_FORM = {
    name: '',
    description: '',
    target_audience: '',
    key_features: '',
    pricing_model: '',
    company_id: '',
};

export default function ProductForm({ product, defaultCompanyId, companies: propCompanies, onClose }) {
    const isEdit = Boolean(product);

    const [form, setForm] = useState(EMPTY_FORM);
    const [companies, setCompanies] = useState(propCompanies || []);
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);
    const [apiError, setApiError] = useState('');

    // Fetch company list if not provided via props
    useEffect(() => {
        if (!propCompanies) {
            companyApi.getAll(1, 200)
                .then(({ data }) => setCompanies(data.items))
                .catch(() => { });
        }
    }, [propCompanies]);

    // Pre-fill form on edit
    useEffect(() => {
        if (product) {
            setForm({
                name: product.name ?? '',
                description: product.description ?? '',
                target_audience: product.target_audience ?? '',
                key_features: product.key_features ?? '',
                pricing_model: product.pricing_model ?? '',
                company_id: product.company_id ?? defaultCompanyId ?? '',
            });
        } else {
            setForm(f => ({ ...f, company_id: defaultCompanyId ?? '' }));
        }
    }, [product, defaultCompanyId]);

    function handleChange(e) {
        const { name, value } = e.target;
        setForm(f => ({ ...f, [name]: value }));
        if (errors[name]) setErrors(e => ({ ...e, [name]: '' }));
    }

    function validate() {
        const errs = {};
        if (!form.name.trim()) errs.name = 'Product name is required';
        if (!form.company_id) errs.company_id = 'Select a company';
        return errs;
    }

    async function handleSubmit(e) {
        e.preventDefault();
        const errs = validate();
        if (Object.keys(errs).length) { setErrors(errs); return; }

        setSaving(true);
        setApiError('');

        const payload = {
            name: form.name.trim(),
            description: form.description.trim() || null,
            target_audience: form.target_audience.trim() || null,
            key_features: form.key_features.trim() || null,
            pricing_model: form.pricing_model || null,
            company_id: Number(form.company_id),
        };

        try {
            if (isEdit) {
                await productApi.update(product.id, payload);
            } else {
                await productApi.create(payload);
            }
            onClose(true);
        } catch (err) {
            const msg = err.response?.data?.detail || 'An error occurred.';
            setApiError(typeof msg === 'string' ? msg : JSON.stringify(msg));
        } finally {
            setSaving(false);
        }
    }

    return (
        <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose(false)}>
            <div className="modal" role="dialog" aria-modal="true" aria-labelledby="product-form-title">
                <div className="modal-header">
                    <h2 className="modal-title" id="product-form-title">
                        {isEdit ? '✏️ Edit Product' : '📦 New Product'}
                    </h2>
                    <button className="modal-close" onClick={() => onClose(false)} aria-label="Close">×</button>
                </div>

                {apiError && <div className="error-box" style={{ marginBottom: '1rem' }}>⚠ {apiError}</div>}

                <form className="form" onSubmit={handleSubmit} noValidate>
                    {/* Company selector */}
                    <div className="form-group">
                        <label htmlFor="pf-company">Company *</label>
                        <select
                            id="pf-company" name="company_id"
                            value={form.company_id}
                            onChange={handleChange}
                            disabled={Boolean(defaultCompanyId && isEdit)}
                        >
                            <option value="">Select company…</option>
                            {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                        {errors.company_id && <span className="form-hint" style={{ color: 'var(--color-danger)' }}>{errors.company_id}</span>}
                    </div>

                    <div className="form-group">
                        <label htmlFor="pf-name">Product Name *</label>
                        <input
                            id="pf-name" name="name" type="text"
                            value={form.name} onChange={handleChange}
                            placeholder="e.g. PayShield" autoFocus
                        />
                        {errors.name && <span className="form-hint" style={{ color: 'var(--color-danger)' }}>{errors.name}</span>}
                    </div>

                    <div className="form-group">
                        <label htmlFor="pf-desc">Description</label>
                        <textarea
                            id="pf-desc" name="description"
                            value={form.description} onChange={handleChange}
                            placeholder="What does this product do?"
                            rows={3}
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="pf-audience">Target Audience</label>
                        <input
                            id="pf-audience" name="target_audience" type="text"
                            value={form.target_audience} onChange={handleChange}
                            placeholder="Who is this product for?"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="pf-features">Key Features</label>
                        <input
                            id="pf-features" name="key_features" type="text"
                            value={form.key_features} onChange={handleChange}
                            placeholder="Feature 1, Feature 2, Feature 3"
                        />
                        <span className="form-hint">Comma-separated list of key features</span>
                    </div>

                    <div className="form-group">
                        <label htmlFor="pf-pricing">Pricing Model</label>
                        <select id="pf-pricing" name="pricing_model" value={form.pricing_model} onChange={handleChange}>
                            <option value="">Select pricing…</option>
                            {PRICING_MODELS.map(m => <option key={m} value={m}>{m}</option>)}
                        </select>
                    </div>

                    <div className="form-actions">
                        <button type="button" className="btn btn-ghost" onClick={() => onClose(false)} disabled={saving}>
                            Cancel
                        </button>
                        <button type="submit" className="btn btn-primary" disabled={saving}>
                            {saving ? '⏳ Saving…' : isEdit ? '💾 Save Changes' : '✓ Create Product'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
