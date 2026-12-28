import { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Save, Building2, Shield, Zap, Clock, Check, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { getOrganization, updateOrganization } from '../../api/organizations';
import { listSlaPolicies, upsertSlaPolicy } from '../../api/sla';
import { useAuth } from '../../stores/authStore';
import { Topbar } from '../../components/layout/Topbar';
import { PageLoader } from '../../components/ui/Spinner';

const PRIORITIES = ['low', 'medium', 'high', 'critical'];
const PRIORITY_COLORS = {
  low: 'bg-slate-100 text-slate-600 border-slate-200',
  medium: 'bg-blue-50 text-blue-700 border-blue-200',
  high: 'bg-orange-50 text-orange-700 border-orange-200',
  critical: 'bg-red-50 text-red-700 border-red-200',
};

function Section({ icon: Icon, title, description, children }) {
  return (
    <div className="card p-6">
      <div className="flex items-start gap-3 mb-5 pb-5 border-b border-slate-100">
        <div className="w-9 h-9 bg-indigo-100 rounded-lg flex items-center justify-center shrink-0">
          <Icon size={16} className="text-indigo-600" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
          <p className="text-xs text-slate-500 mt-0.5">{description}</p>
        </div>
      </div>
      {children}
    </div>
  );
}

function Toggle({ checked, onChange }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={onChange}
      className={`w-10 h-5.5 rounded-full relative transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1 ${
        checked ? 'bg-indigo-600' : 'bg-slate-300'
      }`} style={{ height: '1.375rem' }}>
      <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all ${checked ? 'left-5' : 'left-0.5'}`} />
    </button>
  );
}

function SlaRow({ policy, onSave }) {
  const [form, setForm] = useState({
    responseMinutes: policy?.responseMinutes ?? 60,
    resolutionMinutes: policy?.resolutionMinutes ?? 480,
    enabled: policy?.enabled ?? true,
  });
  const [saving, setSaving] = useState(false);
  const priority = policy?.priority;

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave({ ...form });
      toast.success(`SLA policy for ${priority} updated`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save SLA policy');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={`flex items-center gap-4 p-4 rounded-xl border ${PRIORITY_COLORS[priority]}`}>
      <div className="w-20 shrink-0">
        <span className="text-xs font-semibold capitalize">{priority}</span>
      </div>
      <div className="flex-1 grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-slate-500 mb-1">Response (min)</label>
          <input type="number" min="1" className="input text-sm py-1.5"
            value={form.responseMinutes}
            onChange={e => setForm({ ...form, responseMinutes: Number(e.target.value) })} />
        </div>
        <div>
          <label className="block text-xs text-slate-500 mb-1">Resolution (min)</label>
          <input type="number" min="1" className="input text-sm py-1.5"
            value={form.resolutionMinutes}
            onChange={e => setForm({ ...form, resolutionMinutes: Number(e.target.value) })} />
        </div>
      </div>
      <div className="flex items-center gap-3 shrink-0">
        <Toggle checked={form.enabled} onChange={() => setForm(f => ({ ...f, enabled: !f.enabled }))} />
        <button type="button" onClick={handleSave} disabled={saving}
          className="btn-primary text-xs px-3 py-1.5">
          {saving ? <div className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : <Save size={12} />}
          Save
        </button>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  const { org, selectOrg } = useAuth();
  const orgId = org?._id;
  const qc = useQueryClient();
  const [savingOrg, setSavingOrg] = useState(false);

  const { data: orgData, isLoading } = useQuery({
    queryKey: ['org', orgId],
    queryFn: () => getOrganization(orgId).then(r => r.data.data),
    enabled: !!orgId,
  });

  const { data: slaPolicies = [] } = useQuery({
    queryKey: ['sla', orgId],
    queryFn: () => listSlaPolicies(orgId).then(r => r.data.data),
    enabled: !!orgId,
  });

  const [form, setForm] = useState({
    name: '',
    settings: { supportEmail: '', timezone: 'UTC', allowCustomerReopens: true },
  });

  useEffect(() => {
    if (orgData) {
      setForm({
        name: orgData.name ?? '',
        settings: {
          supportEmail: orgData.settings?.supportEmail ?? '',
          timezone: orgData.settings?.timezone ?? 'UTC',
          allowCustomerReopens: orgData.settings?.allowCustomerReopens ?? true,
        },
      });
    }
  }, [orgData]);

  const handleSaveOrg = async (e) => {
    e.preventDefault();
    setSavingOrg(true);
    try {
      const { data } = await updateOrganization(orgId, form);
      selectOrg(data.data);
      qc.invalidateQueries({ queryKey: ['org', orgId] });
      toast.success('Settings saved');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save settings');
    } finally {
      setSavingOrg(false);
    }
  };

  const handleSaveSla = async (priority, policyData) => {
    await upsertSlaPolicy(orgId, { priority, ...policyData });
    qc.invalidateQueries({ queryKey: ['sla', orgId] });
  };

  if (isLoading) return <PageLoader />;

  const policyMap = Object.fromEntries(slaPolicies.map(p => [p.priority, p]));

  return (
    <div className="min-h-screen bg-slate-50">
      <Topbar title="Settings" subtitle="Manage your organization preferences" />
      <div className="p-6 max-w-2xl space-y-5">

        <form onSubmit={handleSaveOrg} className="space-y-5">
          {/* Organization */}
          <Section icon={Building2} title="Organization" description="Update your organization's public information">
            <div className="space-y-4">
              <div>
                <label className="label">Organization name</label>
                <input className="input" value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })} />
              </div>
              <div>
                <label className="label">Support email</label>
                <input className="input" type="email" placeholder="support@yourcompany.com"
                  value={form.settings.supportEmail}
                  onChange={e => setForm({ ...form, settings: { ...form.settings, supportEmail: e.target.value } })} />
                <p className="text-xs text-slate-400 mt-1">Outbound emails will be sent from this address.</p>
              </div>
            </div>
          </Section>

          {/* Localization */}
          <Section icon={Zap} title="Localization" description="Time zone and regional settings">
            <div>
              <label className="label">Timezone</label>
              <select className="input" value={form.settings.timezone}
                onChange={e => setForm({ ...form, settings: { ...form.settings, timezone: e.target.value } })}>
                {['UTC','America/New_York','America/Los_Angeles','Europe/London',
                  'Europe/Paris','Asia/Kolkata','Asia/Tokyo','Australia/Sydney'].map(tz => (
                  <option key={tz} value={tz}>{tz.replace(/_/g,' ')}</option>
                ))}
              </select>
            </div>
          </Section>

          {/* Ticket behavior */}
          <Section icon={Shield} title="Ticket Behavior" description="Control how tickets behave in your workspace">
            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <p className="text-sm font-medium text-slate-800">Allow customers to reopen tickets</p>
                <p className="text-xs text-slate-500 mt-0.5">Customers can reopen resolved or closed tickets</p>
              </div>
              <Toggle
                checked={form.settings.allowCustomerReopens}
                onChange={() => setForm({ ...form, settings: { ...form.settings, allowCustomerReopens: !form.settings.allowCustomerReopens } })}
              />
            </label>
          </Section>

          <div className="flex justify-end">
            <button type="submit" className="btn-primary" disabled={savingOrg}>
              {savingOrg
                ? <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                : <Save size={15} />}
              Save changes
            </button>
          </div>
        </form>

        {/* SLA Policies */}
        <Section icon={Clock} title="SLA Policies" description="Set response and resolution time targets by ticket priority">
          <div className="space-y-3">
            <div className="grid grid-cols-[5rem_1fr_1fr_auto] gap-4 px-4 pb-1">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Priority</span>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Response</span>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Resolution</span>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Enabled</span>
            </div>
            {PRIORITIES.map(priority => (
              <SlaRow
                key={priority}
                policy={policyMap[priority] ?? { priority }}
                onSave={(data) => handleSaveSla(priority, data)}
              />
            ))}
          </div>
          <p className="text-xs text-slate-400 mt-3">
            Times are in minutes. Example: 60 = 1 hour, 480 = 8 hours (1 business day).
          </p>
        </Section>

      </div>
    </div>
  );
}
