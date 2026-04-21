import { useState, FormEvent } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Wrench } from 'lucide-react';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { authService } from '../../services/auth';
import { AxiosError } from 'axios';
import type { BaseResponse } from '../../types/common';

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const email = searchParams.get('email') || '';
  const token = searchParams.get('token') || '';

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [errors, setErrors] = useState<string[]>([]);
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setErrors([]);
    setSuccess('');

    if (newPassword !== confirmPassword) {
      setError('Şifrələr uyğun gəlmir');
      return;
    }

    if (!email || !token) {
      setError('Keçərsiz sıfırlama linki');
      return;
    }

    setLoading(true);
    try {
      const res = await authService.resetPassword({ email, token, newPassword });
      if (res.data.success) {
        setSuccess(res.data.message || 'Şifrəniz uğurla yeniləndi!');
        setTimeout(() => navigate('/login'), 3000);
      } else {
        setError(res.data.message || 'Xəta baş verdi');
        if (res.data.errors) setErrors(res.data.errors);
      }
    } catch (err) {
      const axiosErr = err as AxiosError<BaseResponse>;
      setError(axiosErr.response?.data?.message || 'Xəta baş verdi');
      if (axiosErr.response?.data?.errors) setErrors(axiosErr.response.data.errors);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0f0f0f] flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-white/5 rounded-2xl mb-4">
            <Wrench size={28} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight">GarageX</h1>
          <p className="text-gray-500 mt-2">Yeni şifrə təyin edin</p>
        </div>

        <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl shadow-2xl shadow-black/30 p-8">
          {success && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-4 py-3 mb-6">
              <p className="text-sm text-emerald-400">{success}</p>
            </motion.div>
          )}
          {error && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 mb-6">
              <p className="text-sm text-red-400">{error}</p>
              {errors.length > 0 && (
                <ul className="mt-2 space-y-1">
                  {errors.map((e, i) => <li key={i} className="text-xs text-red-400/80">• {e}</li>)}
                </ul>
              )}
            </motion.div>
          )}
          <form onSubmit={handleSubmit} className="space-y-5">
            <Input label="Yeni şifrə" type="password" placeholder="••••••••" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
            <Input label="Şifrəni təsdiqlə" type="password" placeholder="••••••••" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
            <Button type="submit" loading={loading} className="w-full">Şifrəni yenilə</Button>
          </form>
          <div className="mt-6 text-center text-sm">
            <Link to="/login" className="text-gray-500 hover:text-white transition-colors">Geri qayıt</Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
