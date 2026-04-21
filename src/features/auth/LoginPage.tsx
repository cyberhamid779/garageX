import { useState, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Wrench } from 'lucide-react';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { authService } from '../../services/auth';
import { setAuth } from '../../lib/auth';
import { AxiosError } from 'axios';
import type { BaseResponse } from '../../types/common';

export function LoginPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ userNameOrEmail: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await authService.login(form);
      if (res.data.success && res.data.data) {
        const d = res.data.data;
        setAuth(d.token, d.refreshToken, { userName: d.userName, email: d.email, fullName: d.fullName });
        navigate('/dashboard');
      } else {
        setError(res.data.message || 'Giriş uğursuz oldu');
      }
    } catch (err) {
      const axiosErr = err as AxiosError<BaseResponse>;
      setError(axiosErr.response?.data?.message || 'Xəta baş verdi');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0f0f0f] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-white/5 rounded-2xl mb-4">
            <Wrench size={28} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight">GarageX</h1>
          <p className="text-gray-500 mt-2">Hesabınıza daxil olun</p>
        </div>

        <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl shadow-2xl shadow-black/30 p-8">
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 mb-6"
            >
              <p className="text-sm text-red-400">{error}</p>
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label="İstifadəçi adı və ya email"
              placeholder="admin@example.com"
              value={form.userNameOrEmail}
              onChange={(e) => setForm({ ...form, userNameOrEmail: e.target.value })}
              required
            />
            <Input
              label="Şifrə"
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
            <Button type="submit" loading={loading} className="w-full">
              Daxil ol
            </Button>
          </form>

          <div className="mt-6 flex items-center justify-between text-sm">
            <Link to="/register" className="text-gray-500 hover:text-white transition-colors">
              Hesabınız yoxdur? Qeydiyyat
            </Link>
            <Link to="/forgot-password" className="text-gray-500 hover:text-white transition-colors">
              Şifrəni unutmusunuz?
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
