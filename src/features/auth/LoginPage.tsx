import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FormField } from '@/components/shared/FormField';
import { handleFormError } from '@/lib/notify';
import { AuthShell } from './AuthShell';
import { useAuth } from './AuthContext';
import { loginSchema, type LoginFormValues } from './schemas';

interface LocationState {
  from?: string;
  registered?: boolean;
  email?: string;
}

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const state = (useLocation().state as LocationState | null) ?? {};

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: state.email ?? '', password: '' },
  });

  async function onSubmit(values: LoginFormValues) {
    try {
      await login(values);
      navigate(state.from ?? '/dashboard', { replace: true });
    } catch (error) {
      handleFormError(error, setError, ['email', 'password']);
    }
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to your RupeeCopilot account."
      footer={
        <>
          New here?{' '}
          <Link to="/signup" className="font-medium text-primary hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      {state.registered && (
        <p role="status" className="mb-4 rounded-md border border-success/30 bg-success/10 px-3 py-2 text-sm text-success">
          Account created. Sign in to continue.
        </p>
      )}
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-4">
        <FormField label="Email" htmlFor="email" error={errors.email?.message}>
          <Input id="email" type="email" autoComplete="email" aria-invalid={!!errors.email} {...register('email')} />
        </FormField>
        <FormField label="Password" htmlFor="password" error={errors.password?.message}>
          <Input id="password" type="password" autoComplete="current-password" aria-invalid={!!errors.password} {...register('password')} />
        </FormField>
        <Button type="submit" loading={isSubmitting} className="mt-1">
          Sign in
        </Button>
      </form>
    </AuthShell>
  );
}
