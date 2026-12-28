import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { Shield, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../stores/authStore';

export default function AcceptInvitePage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, signIn, selectOrg } = useAuth();
  const token = searchParams.get('token');

  const [invite, setInvite] = useState(null);
  const [inviteError, setInviteError] = useState('');
  const [validating, setValidating] = useState(true);

  // Registration form for new users
  const [form, setForm] = useState({ name: '', password: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) { setInviteError('No invitation token found.'); setValidating(false); return; }
    api.get(`/invitations/validate/${token}`)
      .then(r => { setInvite(r.data.data); })
      .catch(e => { setInviteError(e.response?.data?.message || 'Invalid or expired invitation.'); })
      .finally(() => setValidating(false));
  }, [token]);

  const handleAccept = async (e) => {
    e.preventDefault();
    setError(''); setSubmitting(true);
    try {
      // If not logged in, register first then accept
      if (!user) {
        const { data } = await api.post('/auth/register', {
          name: form.name,
          email: invite.email,
          password: form.password,
        });
        signIn(data.data.accessToken, data.data.refreshToken, data.data.user);
      }
      // Accept the invitation
      const { data: membershipData } = await api.post('/memberships/accept', { token });
      // Set org from invitation so user bypasses /setup
      if (membershipData?.data?.organizationId) {
        try {
          const orgRes = await api.get(`/organizations/${membershipData.data.organizationId}`);
          selectOrg(orgRes.data.data);
        } catch { /* fall through */ }
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to accept invitation.');
    } finally {
      setSubmitting(false);
    }
  };

  if (validating) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/30">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <span className="text-2xl font-bold text-white tracking-tight">SupportFlow</span>
          </div>
        </div>

        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-8 shadow-2xl">
          {inviteError ? (
            <div className="text-center py-4">
              <XCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
              <h2 className="text-lg font-semibold text-white mb-2">Invitation Invalid</h2>
              <p className="text-slate-400 text-sm mb-6">{inviteError}</p>
              <Link to="/login" className="text-indigo-400 hover:text-indigo-300 text-sm">Back to sign in</Link>
            </div>
          ) : (
            <>
              <div className="text-center mb-6">
                <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto mb-3" />
                <h2 className="text-lg font-semibold text-white">You've been invited</h2>
                <p className="text-slate-400 text-sm mt-1">
                  Joining as <span className="text-indigo-400 font-medium capitalize">{invite?.role?.replace('_', ' ')}</span> for <span className="text-white font-medium">{invite?.email}</span>
                </p>
              </div>

              {error && (
                <div className="mb-4 px-3 py-2.5 bg-red-500/10 border border-red-500/20 rounded-lg text-sm text-red-400">{error}</div>
              )}

              <form onSubmit={handleAccept} className="space-y-4">
                {!user && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-1.5">Your name</label>
                      <input type="text" required placeholder="Alex Johnson" value={form.name}
                        onChange={e => setForm({ ...form, name: e.target.value })}
                        className="w-full px-3 py-2.5 bg-white/10 border border-white/10 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-1.5">Create a password</label>
                      <input type="password" required minLength={8} placeholder="Min. 8 characters" value={form.password}
                        onChange={e => setForm({ ...form, password: e.target.value })}
                        className="w-full px-3 py-2.5 bg-white/10 border border-white/10 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm" />
                    </div>
                  </>
                )}

                <button type="submit" disabled={submitting}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-60">
                  {submitting && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                  {user ? 'Accept Invitation' : 'Create account & accept'}
                </button>
              </form>

              {!user && (
                <p className="mt-4 text-center text-xs text-slate-500">
                  Already have an account?{' '}
                  <Link to={`/login?redirect=/accept-invite?token=${token}`} className="text-indigo-400 hover:text-indigo-300">Sign in</Link>
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
