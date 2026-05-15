import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Send, CheckCircle2, User, Mail, Phone, Briefcase, MessageSquare } from 'lucide-react'
import toast from 'react-hot-toast'
import { createLead } from '../utils/api'
import { validateLeadForm, hasErrors } from '../utils/validators'

const BUSINESS_TYPES = [
  'SaaS', 'E-commerce', 'Healthcare', 'Finance',
  'Real Estate', 'Education', 'Marketing Agency',
  'Manufacturing', 'Consulting', 'Other',
]

const FIELD_META = {
  name:          { icon: User,          label: 'Full Name',      type: 'text',  placeholder: 'Jane Doe' },
  email:         { icon: Mail,          label: 'Email Address',  type: 'email', placeholder: 'jane@company.com' },
  phone:         { icon: Phone,         label: 'Phone Number',   type: 'tel',   placeholder: '+1 (555) 000-0000', optional: true },
  business_type: { icon: Briefcase,     label: 'Business Type',  type: 'select' },
  message:       { icon: MessageSquare, label: 'Inquiry Message', type: 'textarea', placeholder: 'Describe your business need or what you are looking for…' },
}

export default function SubmitLead() {
  const navigate = useNavigate()

  const [form,     setForm]     = useState({ name:'', email:'', phone:'', business_type:'', message:'' })
  const [errors,   setErrors]   = useState({})
  const [loading,  setLoading]  = useState(false)
  const [success,  setSuccess]  = useState(false)
  const [touched,  setTouched]  = useState({})

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }))
    if (touched[field]) {
      const errs = validateLeadForm({ ...form, [field]: value })
      setErrors(prev => ({ ...prev, [field]: errs[field] }))
    }
  }

  const handleBlur = (field) => {
    setTouched(prev => ({ ...prev, [field]: true }))
    const errs = validateLeadForm(form)
    setErrors(prev => ({ ...prev, [field]: errs[field] }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const allTouched = Object.keys(FIELD_META).reduce((a,k) => ({...a,[k]:true}), {})
    setTouched(allTouched)
    const errs = validateLeadForm(form)
    setErrors(errs)
    if (hasErrors(errs)) { toast.error('Please fix the errors below.'); return }

    setLoading(true)
    try {
      await createLead(form)
      setSuccess(true)
      toast.success('Inquiry submitted successfully!')
    } catch (err) {
      const serverErrors = err.response?.data?.errors || {}
      if (Object.keys(serverErrors).length) {
        setErrors(serverErrors)
        toast.error('Please fix the errors below.')
      } else {
        toast.error(err.friendlyMessage || 'Submission failed. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setForm({ name:'', email:'', phone:'', business_type:'', message:'' })
    setErrors({}); setTouched({}); setSuccess(false)
  }

  if (success) return <SuccessScreen lead={form} onNew={resetForm} onDashboard={() => navigate('/dashboard')} />

  return (
    <>
      {/* Top bar */}
      <header
        className="flex items-center justify-between px-7 py-4 flex-shrink-0 sticky top-0 z-10"
        style={{ background: 'var(--cream)', borderBottom: '1px solid var(--silk)' }}
      >
        <div>
          <p style={{ fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--soft)', marginBottom: 2 }}>
            Lead Capture
          </p>
          <h1 className="font-serif" style={{ fontSize: 22, fontWeight: 400, color: 'var(--charcoal)', letterSpacing: '0.02em' }}>
            New Business Inquiry
          </h1>
        </div>
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-1.5"
          style={{
            padding: '8px 16px', border: '1px solid var(--silk)', borderRadius: 8,
            background: 'var(--stone)', color: 'var(--ink)', fontSize: 12.5,
            fontFamily: '"Outfit",sans-serif', cursor: 'pointer',
          }}
          onMouseOver={e => e.currentTarget.style.background = 'var(--warm)'}
          onMouseOut={e  => e.currentTarget.style.background = 'var(--stone)'}
        >
          <ArrowLeft size={14} /> Back to Dashboard
        </button>
      </header>

      <div className="flex-1 p-7 fade-in">
        <div style={{ maxWidth: 720, margin: '0 auto' }}>

          {/* Intro card */}
          <div
            className="rounded-xl p-5 mb-8 flex items-start gap-4 interactive-surface"
            style={{ background: 'var(--or-50)', border: '1px solid var(--or-200)' }}
          >
            <div
              className="flex items-center justify-center rounded-lg flex-shrink-0"
              style={{ width: 40, height: 40, background: 'var(--or-100)', color: 'var(--or-500)' }}
            >
              <Briefcase size={18} />
            </div>
            <div>
              <p style={{ fontWeight: 500, color: 'var(--or-700)', fontSize: 14, marginBottom: 3 }}>
                Submit a business inquiry
              </p>
              <p style={{ color: 'var(--or-500)', fontSize: 13, lineHeight: 1.6 }}>
                Complete the form below to capture a new lead. All required fields are marked with an asterisk.
                Our AI will automatically analyse and prioritise the lead once submitted.
              </p>
            </div>
          </div>

          {/* Form card */}
          <div
            className="rounded-xl interactive-surface"
            style={{ background: 'var(--stone)', border: '1px solid var(--silk)', overflow: 'hidden' }}
          >
            {/* Card header */}
            <div
              className="px-6 py-4 flex items-center gap-2"
              style={{ background: 'var(--warm)', borderBottom: '1px solid var(--silk)' }}
            >
              <div
                style={{
                  width: 8, height: 8, borderRadius: '50%',
                  background: 'var(--or-400)',
                }}
              />
              <span style={{ fontSize: 11, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--mid)', fontWeight: 500 }}>
                Lead Information
              </span>
            </div>

            <form onSubmit={handleSubmit} noValidate className="p-6">
              {/* Row 1 */}
              <div className="grid grid-cols-2 gap-5 mb-5">
                <FormField
                  field="name" meta={FIELD_META.name} required
                  value={form.name} error={errors.name}
                  onChange={handleChange} onBlur={handleBlur}
                />
                <FormField
                  field="email" meta={FIELD_META.email} required
                  value={form.email} error={errors.email}
                  onChange={handleChange} onBlur={handleBlur}
                />
              </div>

              {/* Row 2 */}
              <div className="grid grid-cols-2 gap-5 mb-5">
                <FormField
                  field="phone" meta={FIELD_META.phone}
                  value={form.phone} error={errors.phone}
                  onChange={handleChange} onBlur={handleBlur}
                />
                <FormField
                  field="business_type" meta={FIELD_META.business_type} required
                  value={form.business_type} error={errors.business_type}
                  onChange={handleChange} onBlur={handleBlur}
                  selectOptions={BUSINESS_TYPES}
                />
              </div>

              {/* Message */}
              <div className="mb-6">
                <FormField
                  field="message" meta={FIELD_META.message} required
                  value={form.message} error={errors.message}
                  onChange={handleChange} onBlur={handleBlur}
                />
                <div style={{ textAlign: 'right', fontSize: 11, color: 'var(--pale)', marginTop: 4 }}>
                  {form.message.length} / 2000
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center gap-2"
                  style={{
                    padding: '10px 24px', borderRadius: 8,
                    background: loading ? 'var(--pale)' : 'var(--or-400)',
                    border: 'none', color: '#FFF8F0',
                    fontSize: 13, fontWeight: 500,
                    fontFamily: '"Outfit",sans-serif',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    transition: 'background 0.15s',
                  }}
                  onMouseOver={e => !loading && (e.currentTarget.style.background = 'var(--or-500)')}
                  onMouseOut={e  => !loading && (e.currentTarget.style.background = 'var(--or-400)')}
                >
                  {loading ? (
                    <><span className="dot-pulse"><span/><span/><span/></span> Submitting…</>
                  ) : (
                    <><Send size={14} /> Submit Inquiry</>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/dashboard')}
                  style={{
                    padding: '10px 18px', borderRadius: 8,
                    border: '1px solid var(--silk)', background: 'transparent',
                    color: 'var(--mid)', fontSize: 13,
                    fontFamily: '"Outfit",sans-serif', cursor: 'pointer',
                  }}
                  onMouseOver={e => e.currentTarget.style.background = 'var(--warm)'}
                  onMouseOut={e  => e.currentTarget.style.background = 'transparent'}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  )
}

/* ── Field Component ─────────────────────────────────────────── */
function FormField({ field, meta, value, error, onChange, onBlur, required, selectOptions }) {
  const { icon: Icon, label, type, placeholder } = meta
  const inputStyle = {
    width: '100%', padding: '9px 12px 9px 36px',
    border: `1px solid ${error ? '#F09595' : 'var(--silk)'}`,
    borderRadius: 8, background: error ? '#FFF8F8' : 'var(--cream)',
    color: 'var(--charcoal)', fontSize: 13,
    fontFamily: '"Outfit",sans-serif',
  }

  return (
    <div>
      <label style={{ display: 'block', fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--soft)', fontWeight: 500, marginBottom: 6 }}>
        {label} {required && <span style={{ color: 'var(--or-400)' }}>*</span>}
      </label>
      <div style={{ position: 'relative' }}>
        <Icon
          size={14}
          style={{ position: 'absolute', left: 11, top: type === 'textarea' ? 13 : '50%', transform: type === 'textarea' ? 'none' : 'translateY(-50%)', color: error ? '#E24B4A' : 'var(--pale)', zIndex: 1 }}
        />
        {type === 'textarea' ? (
          <textarea
            value={value}
            onChange={e => onChange(field, e.target.value)}
            onBlur={() => onBlur(field)}
            placeholder={placeholder}
            maxLength={2000}
            rows={5}
            style={{ ...inputStyle, paddingTop: 10, resize: 'vertical', minHeight: 110 }}
          />
        ) : type === 'select' ? (
          <select
            value={value}
            onChange={e => onChange(field, e.target.value)}
            onBlur={() => onBlur(field)}
            style={{ ...inputStyle, appearance: 'none', paddingRight: 32 }}
          >
            <option value="">Select industry…</option>
            {selectOptions.map(o => <option key={o} value={o}>{o}</option>)}
          </select>
        ) : (
          <input
            type={type}
            value={value}
            onChange={e => onChange(field, e.target.value)}
            onBlur={() => onBlur(field)}
            placeholder={placeholder}
            style={inputStyle}
          />
        )}
      </div>
      {error && (
        <p style={{ color: '#A32D2D', fontSize: 11, marginTop: 4 }}>{error}</p>
      )}
    </div>
  )
}

/* ── Success Screen ──────────────────────────────────────────── */
function SuccessScreen({ lead, onNew, onDashboard }) {
  return (
    <div className="flex-1 flex items-center justify-center p-7 fade-in">
      <div style={{ maxWidth: 480, width: '100%', textAlign: 'center' }}>
        <div
          className="flex items-center justify-center mx-auto rounded-full mb-6"
          style={{ width: 72, height: 72, background: 'var(--or-50)', border: '2px solid var(--or-200)' }}
        >
          <CheckCircle2 size={34} style={{ color: 'var(--or-400)' }} />
        </div>
        <h2
          className="font-serif mb-3"
          style={{ fontSize: 28, fontWeight: 300, color: 'var(--charcoal)', letterSpacing: '0.03em' }}
        >
          Inquiry Submitted
        </h2>
        <p style={{ color: 'var(--mid)', fontSize: 14, lineHeight: 1.7, marginBottom: 8 }}>
          <strong style={{ color: 'var(--charcoal)' }}>{lead.name}</strong>'s inquiry has been captured successfully.
          The AI will analyse and prioritise it automatically.
        </p>
        <p style={{ color: 'var(--soft)', fontSize: 12, marginBottom: 32, lineHeight: 1.6 }}>
          An acknowledgment has been logged. View it in the dashboard or add another lead below.
        </p>

        <div
          className="rounded-xl p-5 text-left mb-6"
          style={{ background: 'var(--stone)', border: '1px solid var(--silk)' }}
        >
          {[['Name', lead.name], ['Email', lead.email], ['Business', lead.business_type]].map(([k,v]) => (
            <div key={k} className="flex justify-between py-2" style={{ borderBottom: '1px solid var(--silk)' }}>
              <span style={{ color: 'var(--soft)', fontSize: 12.5 }}>{k}</span>
              <span style={{ fontWeight: 500, color: 'var(--charcoal)', fontSize: 12.5 }}>{v}</span>
            </div>
          ))}
          <div className="flex justify-between py-2">
            <span style={{ color: 'var(--soft)', fontSize: 12.5 }}>Status</span>
            <span className="badge-new px-2.5 py-0.5 rounded-full text-xs font-medium">New</span>
          </div>
        </div>

        <div className="flex gap-3 justify-center">
          <button
            onClick={onDashboard}
            style={{
              padding: '10px 24px', borderRadius: 8,
              background: 'var(--or-400)', border: 'none',
              color: '#FFF8F0', fontSize: 13, fontWeight: 500,
              fontFamily: '"Outfit",sans-serif', cursor: 'pointer',
            }}
            onMouseOver={e => e.currentTarget.style.background = 'var(--or-500)'}
            onMouseOut={e  => e.currentTarget.style.background = 'var(--or-400)'}
          >
            View Dashboard
          </button>
          <button
            onClick={onNew}
            style={{
              padding: '10px 20px', borderRadius: 8,
              border: '1px solid var(--silk)', background: 'var(--stone)',
              color: 'var(--ink)', fontSize: 13,
              fontFamily: '"Outfit",sans-serif', cursor: 'pointer',
            }}
            onMouseOver={e => e.currentTarget.style.background = 'var(--warm)'}
            onMouseOut={e  => e.currentTarget.style.background = 'var(--stone)'}
          >
            Add Another
          </button>
        </div>
      </div>
    </div>
  )
}
