import { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router';
import { toast } from 'sonner';
import clsx from 'clsx';
import { Building2, Eye, EyeOff, HandHeart } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { DEMO } from '../lib/constants';
import { DemoStub } from '../components/auth/DemoStub';
import { Button, Container, Field } from '../components/ui';
import { useTitle } from '../hooks/useTitle';

const FINE_SERRATION =
  'polygon(0% 0%, 100% 0%, 100% calc(100% - 7px), 98% 100%, 96% calc(100% - 7px), 94% 100%, 92% calc(100% - 7px), 90% 100%, 88% calc(100% - 7px), 86% 100%, 84% calc(100% - 7px), 82% 100%, 80% calc(100% - 7px), 78% 100%, 76% calc(100% - 7px), 74% 100%, 72% calc(100% - 7px), 70% 100%, 68% calc(100% - 7px), 66% 100%, 64% calc(100% - 7px), 62% 100%, 60% calc(100% - 7px), 58% 100%, 56% calc(100% - 7px), 54% 100%, 52% calc(100% - 7px), 50% 100%, 48% calc(100% - 7px), 46% 100%, 44% calc(100% - 7px), 42% 100%, 40% calc(100% - 7px), 38% 100%, 36% calc(100% - 7px), 34% 100%, 32% calc(100% - 7px), 30% 100%, 28% calc(100% - 7px), 26% 100%, 24% calc(100% - 7px), 22% 100%, 20% calc(100% - 7px), 18% 100%, 16% calc(100% - 7px), 14% 100%, 12% calc(100% - 7px), 10% 100%, 8% calc(100% - 7px), 6% 100%, 4% calc(100% - 7px), 2% 100%, 0% calc(100% - 7px))';

const ROLE_OPTIONS = [
  {
    value: 'donor',
    icon: Building2,
    title: 'I have surplus food',
    body: 'Restaurant, hostel mess, caterer, bakery or hotel',
  },
  {
    value: 'receiver',
    icon: HandHeart,
    title: 'I collect food for people',
    body: 'NGO, shelter, community kitchen or volunteer group',
  },
];

function PasswordInput(props) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input {...props} type={show ? 'text' : 'password'} className="field pr-12" />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        className="absolute top-1/2 right-1 grid size-10 -translate-y-1/2 place-items-center rounded-md text-ticket-soft hover:text-ticket-ink"
        aria-label={show ? 'Hide password' : 'Show password'}
      >
        {show ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
      </button>
    </div>
  );
}

export default function AuthPage({ mode }) {
  const isLogin = mode === 'login';
  useTitle(isLogin ? 'Sign in' : 'Join');
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const from = location.state?.from ?? '/dashboard';

  const [values, setValues] = useState({
    role: ['donor', 'receiver'].includes(params.get('role')) ? params.get('role') : '',
    name: '',
    organization: '',
    email: '',
    password: '',
    city: '',
    phone: '',
  });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(null);

  const bind = (key) => ({
    name: key,
    value: values[key],
    onChange: (e) => {
      setValues((v) => ({ ...v, [key]: e.target.value }));
      if (errors[key]) {
        setErrors((er) => ({ ...er, [key]: undefined }));
      }
    },
  });

  const check = () => {
    const e = {};
    if (!isLogin && !values.role) {
      e.role = 'Choose whether you donate or collect food';
    }
    if (!isLogin && values.name.trim().length < 2) {
      e.name = 'Enter your name (at least 2 characters)';
    }
    if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) {
      e.email = 'Enter a valid email address';
    }
    if (!isLogin) {
      if (values.password.length < 8) {
        e.password = 'Use at least 8 characters';
      }
    } else if (!values.password) {
      e.password = 'Enter your password';
    }
    return e;
  };

  const finish = (user, verb) => {
    toast.success(`${verb}, ${user.name.split(' ')[0]}.`);
    void navigate(from, { replace: true });
  };

  const submit = async (e) => {
    e.preventDefault();
    const errs = check();
    setErrors(errs);
    if (Object.keys(errs).length) {
      e.currentTarget.querySelector(`[name="${Object.keys(errs)[0]}"]`)?.focus();
      return;
    }
    setBusy('form');
    try {
      const user = isLogin
        ? await login({ email: values.email, password: values.password })
        : await register(values);
      finish(user, isLogin ? 'Welcome back' : 'Welcome to MealBridge');
    } catch (error) {
      setErrors(error.fields ?? {});
      toast.error(error.message);
    } finally {
      setBusy(null);
    }
  };

  const demo = async (role) => {
    setBusy(role);
    try {
      finish(await login(DEMO[role]), 'Signed in to the demo');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="pt-8 pb-16 sm:pt-12 sm:pb-20">
      <Container className="mb-5 max-w-5xl">
        <p className="text-sm font-medium text-ground-soft">
          {isLogin ? 'Kitchen pass sign-in' : 'New kitchen or collector pass'}
        </p>
      </Container>

      <div className="relative">
        <div className="steel-rail relative z-10" aria-hidden />

        <Container className="relative z-20 -mt-2 max-w-5xl">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_21rem] lg:items-start lg:gap-12">
            <div className="ticket-shadow relative pt-1">
              <span
                className="rail-clip pointer-events-none absolute -top-3.5 left-1/2 z-20 -translate-x-1/2"
                aria-hidden
              />
              <div
                className="ticket overflow-hidden text-ticket-ink"
                style={{ clipPath: FINE_SERRATION, borderRadius: '4px 4px 0 0' }}
              >
                <div className="flex items-center justify-between gap-2 bg-ticket-2 px-6 py-2.5 text-xs font-semibold text-ticket-soft sm:px-8">
                  <span>{isLogin ? 'Sign in' : 'Create account'}</span>
                  <span>MealBridge pass</span>
                </div>

                <div className="px-6 pt-6 pb-9 sm:px-8 sm:pt-7 sm:pb-10">
                  <h1 className="display text-[clamp(2.4rem,5vw,3.5rem)] text-ticket-ink">
                    {isLogin ? 'Sign in to MealBridge' : 'Join MealBridge'}
                  </h1>
                  <p className="mt-2 text-sm text-ticket-soft sm:text-base">
                    {isLogin ? (
                      <>
                        New here?{' '}
                        <Link to="/register" className="font-semibold text-leaf hover:underline">
                          Create an account
                        </Link>
                      </>
                    ) : (
                      <>
                        Already have an account?{' '}
                        <Link
                          to="/login"
                          state={location.state}
                          className="font-semibold text-leaf hover:underline"
                        >
                          Sign in
                        </Link>
                      </>
                    )}
                  </p>

                  <form onSubmit={(e) => void submit(e)} noValidate className="mt-7 grid gap-5">
                    {!isLogin && (
                      <fieldset>
                        <legend className="mb-2 text-sm font-semibold text-ticket-ink">
                          How will you use MealBridge?
                          <span className="text-tomato" aria-hidden>
                            {' '}
                            *
                          </span>
                        </legend>
                        <div className="grid gap-3 sm:grid-cols-2">
                          {ROLE_OPTIONS.map((r) => (
                            <label
                              key={r.value}
                              className={clsx(
                                'flex gap-3 rounded-md p-4 ring-inset transition-[box-shadow,background-color] has-[input:focus-visible]:outline-3 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-leaf',
                                values.role === r.value
                                  ? 'bg-lime text-on-lime ring-2 ring-leaf'
                                  : 'bg-ticket text-ticket-ink ring-1 ring-ticket-line hover:ring-ticket-ink',
                              )}
                            >
                              <input
                                type="radio"
                                name="role"
                                value={r.value}
                                checked={values.role === r.value}
                                onChange={() => {
                                  setValues((v) => ({ ...v, role: r.value }));
                                  setErrors((er) => ({ ...er, role: undefined }));
                                }}
                                className="sr-only"
                              />
                              <r.icon className="mt-0.5 size-5 shrink-0" aria-hidden />
                              <span>
                                <span className="block text-sm font-semibold">{r.title}</span>
                                <span
                                  className={clsx(
                                    'block text-xs',
                                    values.role === r.value
                                      ? 'text-on-lime/80'
                                      : 'text-ticket-soft',
                                  )}
                                >
                                  {r.body}
                                </span>
                              </span>
                            </label>
                          ))}
                        </div>
                        {errors.role && (
                          <p role="alert" className="mt-1.5 text-sm font-medium text-tomato">
                            {errors.role}
                          </p>
                        )}
                      </fieldset>
                    )}

                    {!isLogin && (
                      <div className="grid gap-5 sm:grid-cols-2">
                        <Field label="Your name" required error={errors.name}>
                          {(a) => <input {...a} autoComplete="name" className="field" {...bind('name')} />}
                        </Field>
                        <Field
                          label={values.role === 'receiver' ? 'Organisation' : 'Kitchen or business'}
                          error={errors.organization}
                        >
                          {(a) => (
                            <input
                              {...a}
                              autoComplete="organization"
                              className="field"
                              {...bind('organization')}
                            />
                          )}
                        </Field>
                      </div>
                    )}

                    <Field label="Email" required error={errors.email}>
                      {(a) => (
                        <input
                          {...a}
                          type="email"
                          autoComplete="email"
                          inputMode="email"
                          className="field"
                          {...bind('email')}
                        />
                      )}
                    </Field>

                    <Field
                      label="Password"
                      required
                      hint={isLogin ? undefined : 'At least 8 characters.'}
                      error={errors.password}
                    >
                      {(a) => (
                        <PasswordInput
                          {...a}
                          autoComplete={isLogin ? 'current-password' : 'new-password'}
                          {...bind('password')}
                        />
                      )}
                    </Field>

                    {!isLogin && (
                      <div className="grid gap-5 sm:grid-cols-2">
                        <Field label="City" error={errors.city}>
                          {(a) => (
                            <input
                              {...a}
                              autoComplete="address-level2"
                              className="field"
                              {...bind('city')}
                            />
                          )}
                        </Field>
                        <Field
                          label="Phone"
                          hint="Shared only with the other side of a pickup."
                          error={errors.phone}
                        >
                          {(a) => (
                            <input {...a} type="tel" autoComplete="tel" className="field" {...bind('phone')} />
                          )}
                        </Field>
                      </div>
                    )}

                    <Button
                      type="submit"
                      size="lg"
                      loading={busy === 'form'}
                      disabled={Boolean(busy)}
                      className="mt-1 w-full sm:w-auto sm:justify-self-start"
                    >
                      {isLogin ? 'Sign in' : 'Create account'}
                    </Button>
                  </form>
                </div>
              </div>
            </div>

            <DemoStub busy={busy} onDemo={(role) => void demo(role)} />
          </div>
        </Container>
      </div>
    </div>
  );
}
