import { type ReactNode, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm, type FieldError } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  answersAsText,
  emptyValues,
  FORMS_ENDPOINT,
  schemaFor,
  sendForm,
  type FormDefinition,
  type FormField,
  type FormValues,
} from '@/data/northStarForms';
import { NORTH_STAR_EMAIL } from '@/data/northStarResearch';

/** Longer emails are cut off by some mail apps, so those start empty and the answers are pasted in. */
const MAX_MAILTO = 1800;

interface ResearchFormProps {
  form: FormDefinition;
  /** Answers to start with, for example from a link that names an opportunity. Applied after the page loads. */
  prefill?: () => Partial<FormValues>;
  /** Shown once the form has really been received. */
  success: ReactNode;
}

/** One form for all of North Star: it draws, checks and sends whatever src/data/northStarForms.ts describes. */
const ResearchForm = ({ form, prefill, success }: ResearchFormProps) => {
  const [state, setState] = useState<'idle' | 'sent' | 'failed'>('idle');
  const [copied, setCopied] = useState(false);
  const trap = useRef<HTMLInputElement>(null);
  const notice = useRef<HTMLDivElement>(null);
  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors, isSubmitting, submitCount },
  } = useForm<FormValues>({ resolver: zodResolver(schemaFor(form)), defaultValues: emptyValues(form) });

  useEffect(() => {
    for (const [name, value] of Object.entries(prefill?.() ?? {})) {
      if (value && !getValues(name)?.toString()) setValue(name, value);
    }
    // once, after hydration
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (state !== 'idle') notice.current?.focus();
  }, [state]);

  const onSubmit = async (values: FormValues) => {
    setState('idle');
    setCopied(false);
    try {
      await sendForm(form, values, trap.current?.value ?? '');
      setState('sent');
    } catch (error) {
      console.error(error);
      setState('failed');
    }
  };

  if (state === 'sent') {
    return (
      <div className="nr-sent" ref={notice} tabIndex={-1} role="status">
        <h2>We have your {form.noun}.</h2>
        {success}
      </div>
    );
  }

  const problems = Object.keys(errors).length;
  const id = (name: string) => `${form.name}-${name}`;

  const emailInstead = () => {
    const values = getValues();
    const link = (body: string) =>
      `mailto:${NORTH_STAR_EMAIL}?subject=${encodeURIComponent(`North Star ${form.noun}`)}&body=${encodeURIComponent(body)}`;
    const full = link(answersAsText(form, values));
    return full.length <= MAX_MAILTO ? full : link('(Copy your answers with the button on the page, then paste them here.)');
  };

  const field = (f: FormField) => {
    const error = errors[f.name] as FieldError | undefined;
    const describedBy = [f.hint && `${id(f.name)}-hint`, error && `${id(f.name)}-error`].filter(Boolean).join(' ') || undefined;
    const shared = {
      ...register(f.name),
      id: id(f.name),
      'aria-invalid': error ? true : undefined,
      'aria-describedby': describedBy,
      'aria-required': f.optional ? undefined : true,
    };
    const hint = f.hint && (
      <p className="nr-hint" id={`${id(f.name)}-hint`}>
        {f.hint}
      </p>
    );
    const message = error && (
      <p className="nr-error" id={`${id(f.name)}-error`}>
        {error.message}
      </p>
    );

    if (f.type === 'checks') {
      return (
        <fieldset key={f.name} className="nr-field nr-field--wide" aria-describedby={describedBy}>
          <legend>{f.label}</legend>
          {hint}
          <div className="nr-checks">
            {f.options.map((o) => (
              <label key={o.value} className="nr-check">
                <input type="checkbox" value={o.value} {...register(f.name)} />
                <span>{o.label}</span>
              </label>
            ))}
          </div>
          {message}
        </fieldset>
      );
    }

    return (
      <div key={f.name} className={f.type === 'textarea' ? 'nr-field nr-field--wide' : 'nr-field'}>
        <label htmlFor={id(f.name)}>
          {f.label}
          {f.optional && <span> (optional)</span>}
        </label>
        {hint}
        {f.type === 'textarea' && <textarea {...shared} rows={f.rows ?? 4} />}
        {f.type === 'select' && (
          <select {...shared}>
            <option value="">Choose one</option>
            {f.options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        )}
        {(f.type === 'text' || f.type === 'email') && (
          <input
            {...shared}
            type={f.type}
            autoComplete={f.autoComplete ?? 'off'}
            autoCapitalize={f.type === 'email' ? 'none' : undefined}
          />
        )}
        {message}
      </div>
    );
  };

  const consentError = errors.consent as FieldError | undefined;

  return (
    // method and action are for a page whose script hasn't loaded: without them the answers would land in the address bar
    <form
      className="nr-form"
      method="POST"
      action={FORMS_ENDPOINT}
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      aria-busy={isSubmitting}
    >
      <input type="hidden" name="form-name" value={form.name} />
      {/* People never see this; programs that fill in every box give themselves away. */}
      <div hidden>
        <label>
          Leave this empty <input ref={trap} name="bot-field" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {form.sections.map((s) => (
        <section key={s.legend} className="nr-form__part" aria-labelledby={id(s.legend.replace(/\W+/g, '-'))}>
          <div>
            <h2 id={id(s.legend.replace(/\W+/g, '-'))}>{s.legend}</h2>
            {s.note && <p>{s.note}</p>}
          </div>
          <div className="nr-form__fields">{s.fields.map(field)}</div>
        </section>
      ))}

      <section className="nr-form__part" aria-label="Privacy and sending">
        <div>
          <h2>Before you send it</h2>
        </div>
        <div>
          <p className="nr-privacy">
            We use your answers only to consider and reply to this {form.noun}. They are stored by Netlify, which hosts this
            website, and never sold. You can ask us to delete them at any time. Read the{' '}
            <Link className="ns-link" to="/north-star/integrity#privacy">
              full privacy notice
            </Link>
            .
          </p>
          <label className="nr-check nr-check--consent">
            <input
              type="checkbox"
              {...register('consent')}
              aria-invalid={consentError ? true : undefined}
              aria-describedby={consentError ? id('consent-error') : undefined}
              aria-required
            />
            <span>{form.consent}</span>
          </label>
          {consentError && (
            <p className="nr-error" id={id('consent-error')}>
              {consentError.message}
            </p>
          )}

          <button type="submit" className="ns-btn nr-submit" disabled={isSubmitting}>
            {isSubmitting ? 'Sending…' : form.submitLabel}
          </button>

          <p className="nr-error" role="alert">
            {submitCount > 0 && problems > 0 && !isSubmitting && state === 'idle'
              ? `Nothing was sent yet. ${problems === 1 ? 'One answer needs' : `${problems} answers need`} another look.`
              : ''}
          </p>

          {state === 'failed' && (
            <div className="nr-failed" ref={notice} tabIndex={-1} role="alert">
              <h3>We couldn’t confirm that your {form.noun} arrived.</h3>
              <p>
                Your answers are still here. Try sending it again, or email them to {NORTH_STAR_EMAIL} and we’ll read them
                there.
              </p>
              <div className="ns-actions">
                <a className="ns-btn" href={emailInstead()}>
                  Email it instead
                </a>
                <button
                  type="button"
                  className="ns-btn ns-btn--line"
                  onClick={() =>
                    navigator.clipboard
                      .writeText(answersAsText(form, getValues()))
                      .then(() => setCopied(true))
                      .catch(() => setCopied(false))
                  }
                >
                  <span>{copied ? 'Copied' : 'Copy my answers'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </form>
  );
};

export default ResearchForm;
