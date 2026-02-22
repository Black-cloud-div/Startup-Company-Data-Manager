/**
 * CompanyForm — modal form for creating and editing companies.
 * Controlled inputs, validation, and submit to backend API.
 */
import { useState, useEffect } from 'react';
import { companyApi } from '../services/api';

const EMPTY_FORM = {
    name: '',
    tagline: '',
    description: '',
    industry: '',
    founded_year: '',
    employee_count: '',
    headquarters: '',
    website_url: '',
};

const INDUSTRIES = ['FinTech', 'HealthTech', 'EdTech', 'CleanTech', 'AI & SaaS', 'Other'];

export default function CompanyForm({ company, onClose }) {
    const isEdit = Boolean(company);
    const [form, setForm] = useState(EMPTY_FORM);
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);
    const [apiError, setApiError] = useState('');

    useEffect(() => {
        if (company) {
            setForm({
                name: company.name ?? '',
                tagline: company.tagline ?? '',
                description: company.description ?? '',
                industry: company.industry ?? '',
                founded_year: company.founded_year ?? '',
                employee_count: company.employee_count ?? '',
                headquarters: company.headquarters ?? '',
                website_url: company.website_url ?? '',
            });
        }
    }, [company]);

    function handleChange(e) {
        const { name, value } = e.target;
        setForm(f => ({ ...f, [name]: value }));
        if (errors[name]) setErrors(e => ({ ...e, [name]: '' }));
    }

    function validate() {
        const errs = {};
        if (!form.name.trim()) errs.name = 'Company name is required';
        if (form.founded_year && (form.founded_year < 1900 || form.founded_year > 2025))
            errs.founded_year = 'Founded year must be between 1900 and 2025';
        if (form.employee_count && form.employee_count < 1)
            errs.employee_count = 'Employee count must be positive';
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
            tagline: form.tagline.trim() || null,
            description: form.description.trim() || null,
            industry: form.industry || null,
            founded_year: form.founded_year ? Number(form.founded_year) : null,
            employee_count: form.employee_count ? Number(form.employee_count) : null,
            headquarters: form.headquarters.trim() || null,
            website_url: form.website_url.trim() || null,
        };

        try {
            if (isEdit) {
                await companyApi.update(company.id, payload);
            } else {
                await companyApi.create({ ...payload, products: [] });
            }
            onClose(true); // true = saved
        } catch (err) {
            const msg = err.response?.data?.detail || 'An error occurred. Please try again.';
            setApiError(typeof msg === 'string' ? msg : JSON.stringify(msg));
        } finally {
            setSaving(false);
        }
    }

    return (
        <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose(false)}>
            <div className="modal" role="dialog" aria-modal="true" aria-labelledby="company-form-title">
                <div className="modal-header">
                    <h2 className="modal-title" id="company-form-title">
                        {isEdit ? '✏️ Edit Company' : '🏢 New Company'}
                    </h2>
                    <button className="modal-close" onClick={() => onClose(false)} aria-label="Close">×</button>
                </div>

                {apiError && <div className="error-box" style={{ marginBottom: '1rem' }}>⚠ {apiError}</div>}

                <form className="form" onSubmit={handleSubmit} noValidate>
                    <div className="form-group">
                        <label htmlFor="cf-name">Company Name *</label>
                        <input
                            id="cf-name" name="name" type="text"
                            value={form.name} onChange={handleChange}
                            placeholder="e.g. NeuralPay" autoFocus
                        />
                        {errors.name && <span className="form-hint" style={{ color: 'var(--color-danger)' }}>{errors.name}</span>}
                    </div>

                    <div className="form-grid">
                        <div className="form-group">
                            <label htmlFor="cf-industry">Industry</label>
                            <select id="cf-industry" name="industry" value={form.industry} onChange={handleChange}>
                                <option value="">Select industry…</option>
                                {INDUSTRIES.map(i => <option key={i} value={i}>{i}</option>)}
                            </select>
                        </div>
                        <div className="form-group">
                            <label htmlFor="cf-founded">Founded Year</label>
                            <input
                                id="cf-founded" name="founded_year" type="number"
                                min="1900" max="2025"
                                value={form.founded_year} onChange={handleChange}
                                placeholder="e.g. 2021"
                            />
                            {errors.founded_year && <span className="form-hint" style={{ color: 'var(--color-danger)' }}>{errors.founded_year}</span>}
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="cf-tagline">Tagline</label>
                        <input
                            id="cf-tagline" name="tagline" type="text"
                            value={form.tagline} onChange={handleChange}
                            placeholder="Short catchy tagline…"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="cf-desc">Description</label>
                        <textarea
                            id="cf-desc" name="description"
                            value={form.description} onChange={handleChange}
                            placeholder="What does this company do?"
                            rows={3}
                        />
                    </div>

                    <div className="form-grid">
                        <div className="form-group">
                            <label htmlFor="cf-employees">Employee Count</label>
                            <input
                                id="cf-employees" name="employee_count" type="number"
                                min="1"
                                value={form.employee_count} onChange={handleChange}
                                placeholder="e.g. 50"
                            />
                            {errors.employee_count && <span className="form-hint" style={{ color: 'var(--color-danger)' }}>{errors.employee_count}</span>}
                        </div>
                        <div className="form-group">
                            <label htmlFor="cf-hq">Headquarters</label>
                            <input
                                id="cf-hq" name="headquarters" type="text"
                                value={form.headquarters} onChange={handleChange}
                                placeholder="e.g. San Francisco, USA"
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="cf-url">Website URL</label>
                        <input
                            id="cf-url" name="website_url" type="url"
                            value={form.website_url} onChange={handleChange}
                            placeholder="https://…"
                        />
                    </div>

                    <div className="form-actions">
                        <button type="button" className="btn btn-ghost" onClick={() => onClose(false)} disabled={saving}>
                            Cancel
                        </button>
                        <button type="submit" className="btn btn-primary" disabled={saving}>
                            {saving ? '⏳ Saving…' : isEdit ? '💾 Save Changes' : '✓ Create Company'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
