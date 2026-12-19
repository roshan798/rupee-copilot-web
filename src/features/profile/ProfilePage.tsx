import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '@/features/auth/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { CurrencyInput } from '@/components/shared/CurrencyInput';
import { DatePicker } from '@/components/shared/DatePicker';
import { FormField } from '@/components/shared/FormField';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { formatDateTime } from '@/lib/dates';
import { handleFormError, notifySuccess } from '@/lib/notify';
import type { UserResponse } from '@/api/types';
import { useChangePassword, useDeactivateAccount, useUpdateProfile } from './hooks';
import {
  changePasswordSchema,
  profileSchema,
  type ChangePasswordFormValues,
  type ProfileFormValues,
} from './schemas';

export function ProfilePage() {
  const { user } = useAuth();
  if (!user) return null;
  return (
    <>
      <PageHeader title="Profile & security" description="Manage your details, password and account." />
      <div className="grid gap-4">
        <AccountSummary user={user} />
        <ProfileCard key={user.id + user.createdAt + (user.fullName ?? '')} user={user} />
        <PasswordCard />
        <DangerZone />
      </div>
    </>
  );
}

function AccountSummary({ user }: { user: UserResponse }) {
  return (
    <Card>
      <CardContent className="grid gap-4 p-5 sm:grid-cols-4">
        <Fact label="Email" value={<span className="break-all">{user.email}</span>} />
        <Fact label="Role" value={<StatusBadge status={user.role} />} />
        <Fact label="Status" value={<StatusBadge status={user.accountStatus} />} />
        <Fact label="Member since" value={formatDateTime(user.createdAt)} />
      </CardContent>
    </Card>
  );
}

function Fact({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <div className="mt-1 text-sm font-medium">{value}</div>
    </div>
  );
}

function ProfileCard({ user }: { user: UserResponse }) {
  const update = useUpdateProfile();
  const {
    register,
    control,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: user.fullName,
      dob: user.dob ?? '',
      preferredCurrency: user.preferredCurrency ?? 'INR',
      monthlyIncome: user.monthlyIncome ?? undefined,
      financialGoalSummary: user.financialGoalSummary ?? '',
    },
  });

  async function onSubmit(values: ProfileFormValues) {
    try {
      const saved = await update.mutateAsync({
        fullName: values.fullName,
        ...(values.dob && { dob: values.dob }),
        ...(values.preferredCurrency && { preferredCurrency: values.preferredCurrency }),
        ...(values.monthlyIncome !== undefined && { monthlyIncome: values.monthlyIncome }),
        financialGoalSummary: values.financialGoalSummary,
      });
      reset({
        fullName: saved.fullName,
        dob: saved.dob ?? '',
        preferredCurrency: saved.preferredCurrency ?? 'INR',
        monthlyIncome: saved.monthlyIncome ?? undefined,
        financialGoalSummary: saved.financialGoalSummary ?? '',
      });
      notifySuccess('Profile updated');
    } catch (error) {
      handleFormError(error, setError, ['fullName', 'dob', 'preferredCurrency', 'monthlyIncome', 'financialGoalSummary']);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Your details</CardTitle>
        <CardDescription>Your monthly income and goal help put your numbers in context.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-4 sm:grid-cols-2">
          <FormField label="Full name" htmlFor="pf-name" required error={errors.fullName?.message}>
            <Input id="pf-name" autoComplete="name" aria-invalid={!!errors.fullName} {...register('fullName')} />
          </FormField>
          <FormField label="Date of birth" htmlFor="pf-dob" error={errors.dob?.message}>
            <DatePicker id="pf-dob" aria-invalid={!!errors.dob} {...register('dob')} />
          </FormField>
          <FormField label="Preferred currency" htmlFor="pf-cur" error={errors.preferredCurrency?.message} description="ISO code, e.g. INR">
            <Input id="pf-cur" maxLength={3} className="uppercase" aria-invalid={!!errors.preferredCurrency} {...register('preferredCurrency', { setValueAs: (v: string) => v.toUpperCase() })} />
          </FormField>
          <FormField label="Monthly income" htmlFor="pf-income" error={errors.monthlyIncome?.message}>
            <Controller
              control={control}
              name="monthlyIncome"
              render={({ field }) => (
                <CurrencyInput id="pf-income" value={field.value} onChange={field.onChange} onBlur={field.onBlur} invalid={!!errors.monthlyIncome} />
              )}
            />
          </FormField>
          <FormField className="sm:col-span-2" label="Financial goal" htmlFor="pf-goal" error={errors.financialGoalSummary?.message} description="Up to 500 characters.">
            <Textarea id="pf-goal" rows={3} aria-invalid={!!errors.financialGoalSummary} {...register('financialGoalSummary')} />
          </FormField>
          <div className="flex justify-end gap-2 sm:col-span-2">
            <Button type="button" variant="outline" disabled={!isDirty} onClick={() => reset()}>
              Discard
            </Button>
            <Button type="submit" loading={isSubmitting} disabled={!isDirty}>
              Save changes
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

function PasswordCard() {
  const change = useChangePassword();
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  async function onSubmit({ currentPassword, newPassword }: ChangePasswordFormValues) {
    try {
      await change.mutateAsync({ currentPassword, newPassword });
      reset();
      notifySuccess('Password changed');
    } catch (error) {
      handleFormError(error, setError, ['currentPassword', 'newPassword']);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Change password</CardTitle>
        <CardDescription>Use 8–72 characters with upper and lower case letters and a number.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid max-w-md gap-4">
          <FormField label="Current password" htmlFor="pw-current" error={errors.currentPassword?.message}>
            <Input id="pw-current" type="password" autoComplete="current-password" aria-invalid={!!errors.currentPassword} {...register('currentPassword')} />
          </FormField>
          <FormField label="New password" htmlFor="pw-new" error={errors.newPassword?.message}>
            <Input id="pw-new" type="password" autoComplete="new-password" aria-invalid={!!errors.newPassword} {...register('newPassword')} />
          </FormField>
          <FormField label="Confirm new password" htmlFor="pw-confirm" error={errors.confirmPassword?.message}>
            <Input id="pw-confirm" type="password" autoComplete="new-password" aria-invalid={!!errors.confirmPassword} {...register('confirmPassword')} />
          </FormField>
          <div>
            <Button type="submit" loading={isSubmitting}>
              Update password
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

function DangerZone() {
  const { clearSession } = useAuth();
  const deactivate = useDeactivateAccount();
  const [open, setOpen] = useState(false);

  return (
    <Card className="border-destructive/40">
      <CardHeader>
        <CardTitle className="text-destructive">Deactivate account</CardTitle>
        <CardDescription>
          You'll be signed out and won't be able to use RupeeCopilot until an administrator reactivates your account.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button variant="destructive" onClick={() => setOpen(true)}>
          Deactivate my account
        </Button>
      </CardContent>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        destructive
        title="Deactivate your account?"
        description="You'll be signed out immediately. Your data is kept, but you can't sign in until an administrator reactivates the account."
        confirmLabel="Deactivate"
        onConfirm={async () => {
          await deactivate.mutateAsync();
          notifySuccess('Account deactivated');
          clearSession();
        }}
      />
    </Card>
  );
}
