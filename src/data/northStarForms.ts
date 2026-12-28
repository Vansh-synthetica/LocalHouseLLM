import { z } from 'zod';
import { contributionAreas, opportunities } from './northStarResearch';

/**
 * The North Star forms: application, research submission and institutional enquiry.
 *
 * They are received by Netlify Forms. scripts/prerender.mjs writes every form below into
 * dist/__forms.html, which is how Netlify learns about them at deploy time; the pages post
 * to that file. Until "form detection" is on for the site in Netlify, a post gets a 404 and
 * the form says so, so nobody is told their message arrived when it didn't.
 */
export const FORMS_ENDPOINT = '/__forms.html';

interface FieldBase {
  name: string;
  label: string;
  hint?: string;
  optional?: boolean;
  max?: number;
}

export type FormField = FieldBase &
  (
    | { type: 'text' | 'email' | 'textarea'; autoComplete?: string; rows?: number }
    | { type: 'select'; options: { value: string; label: string }[] }
    | { type: 'checks'; options: { value: string; label: string }[] }
  );

export interface FormDefinition {
  /** The form's name in Netlify. Never change it after publishing, or old entries are split from new ones. */
  name: string;
  /** What the thing being sent is called in messages: "your application". */
  noun: string;
  submitLabel: string;
  sections: { legend: string; note?: string; fields: FormField[] }[];
  consent: string;
}

const openOpportunities = opportunities.filter((o) => o.status === 'Open');

export const applicationForm: FormDefinition = {
  name: 'north-star-application',
  noun: 'application',
  submitLabel: 'Send application',
  sections: [
    {
      legend: 'About you',
      fields: [
        { type: 'text', name: 'fullName', label: 'Full name', autoComplete: 'name', max: 120 },
        { type: 'email', name: 'email', label: 'Email address', autoComplete: 'email', max: 255 },
        { type: 'text', name: 'country', label: 'Country', autoComplete: 'country-name', max: 80 },
        { type: 'text', name: 'timezone', label: 'Time zone', max: 80 },
      ],
    },
    {
      legend: 'What you bring',
      note: 'Self-taught is fine. So is having no publications and no GitHub profile.',
      fields: [
        {
          type: 'textarea',
          name: 'background',
          label: 'Education or work background',
          hint: 'A sentence or two is enough.',
          rows: 3,
          max: 1500,
        },
        { type: 'textarea', name: 'skills', label: 'Relevant skills and experience', rows: 4, max: 2000 },
        {
          type: 'textarea',
          name: 'links',
          label: 'Links to your work',
          hint: 'GitHub, portfolio or publications, if you have any.',
          optional: true,
          rows: 2,
          max: 1000,
        },
      ],
    },
    {
      legend: 'What you want to work on',
      fields: [
        {
          type: 'select',
          name: 'opportunity',
          label: 'Opportunity',
          options: [
            ...openOpportunities.map((o) => ({ value: o.title, label: o.title })),
            { value: 'North Star in general', label: 'North Star in general' },
          ],
        },
        {
          type: 'checks',
          name: 'areas',
          label: 'Areas that interest you',
          hint: 'Pick as many as you like.',
          options: contributionAreas.map((a) => ({ value: a.name, label: a.name })),
        },
        {
          type: 'text',
          name: 'availability',
          label: 'Availability',
          hint: 'For example, five hours a week until June.',
          max: 300,
        },
        {
          type: 'textarea',
          name: 'reason',
          label: 'Why do you want to take part?',
          hint: 'If there’s a question you already want answered, tell us.',
          rows: 5,
          max: 3000,
        },
      ],
    },
  ],
  consent: 'I agree that LocalHouseLLM may store this application and contact me about it.',
};

export const submissionForm: FormDefinition = {
  name: 'north-star-submission',
  noun: 'submission',
  submitLabel: 'Send submission',
  sections: [
    {
      legend: 'About you',
      fields: [
        { type: 'text', name: 'fullName', label: 'Full name', autoComplete: 'name', max: 120 },
        { type: 'email', name: 'email', label: 'Email address', autoComplete: 'email', max: 255 },
        {
          type: 'text',
          name: 'creditName',
          label: 'Names to credit',
          hint: 'Everyone who worked on it. Write “none” to stay anonymous.',
          max: 500,
        },
      ],
    },
    {
      legend: 'The work',
      note: 'Send links, not files. A public repository, a shared document or an archive page all work.',
      fields: [
        {
          type: 'select',
          name: 'kind',
          label: 'What are you sending?',
          options: ['Work for an agreed assignment', 'An independent replication', 'A challenge or correction', 'Independent research'].map(
            (v) => ({ value: v, label: v }),
          ),
        },
        { type: 'text', name: 'title', label: 'Title', max: 200 },
        { type: 'textarea', name: 'links', label: 'Links to the work', hint: 'Make sure we can open them.', rows: 3, max: 2000 },
        { type: 'textarea', name: 'summary', label: 'What did you find?', rows: 5, max: 4000 },
      ],
    },
    {
      legend: 'So others can check it',
      fields: [
        {
          type: 'textarea',
          name: 'method',
          label: 'How can someone repeat it?',
          hint: 'Models, versions, settings, hardware, data and the steps in order.',
          rows: 5,
          max: 4000,
        },
        {
          type: 'textarea',
          name: 'limitations',
          label: 'Limitations and failures',
          hint: 'What didn’t work, and what the result doesn’t show.',
          rows: 4,
          max: 3000,
        },
        {
          type: 'textarea',
          name: 'provenance',
          label: 'Sources, licences and AI tools',
          hint: 'Where data and code came from, their licences, and any AI tools you used.',
          rows: 3,
          max: 2000,
        },
      ],
    },
  ],
  consent:
    'This is my own work, or I have permission to send it. LocalHouseLLM may store it, review it and contact me about it.',
};

export const enquiryForm: FormDefinition = {
  name: 'north-star-partnership',
  noun: 'enquiry',
  submitLabel: 'Send enquiry',
  sections: [
    {
      legend: 'You and your institution',
      fields: [
        { type: 'text', name: 'fullName', label: 'Full name', autoComplete: 'name', max: 120 },
        { type: 'email', name: 'email', label: 'Email address', autoComplete: 'email', max: 255 },
        { type: 'text', name: 'institution', label: 'Institution or group', autoComplete: 'organization', max: 200 },
        { type: 'text', name: 'role', label: 'Your role', autoComplete: 'organization-title', max: 160 },
      ],
    },
    {
      legend: 'The collaboration',
      fields: [
        {
          type: 'select',
          name: 'kind',
          label: 'What do you have in mind?',
          options: [
            'Supervised student project',
            'Joint experiment',
            'Benchmark development',
            'Workshop',
            'Internship',
            'Research publication',
            'Something else',
          ].map((v) => ({ value: v, label: v })),
        },
        {
          type: 'textarea',
          name: 'message',
          label: 'Tell us about it',
          hint: 'The question, who would be involved and any dates we should know.',
          rows: 6,
          max: 4000,
        },
        { type: 'text', name: 'links', label: 'Website', optional: true, max: 400 },
      ],
    },
  ],
  consent: 'I agree that LocalHouseLLM may store this enquiry and contact me about it.',
};

export const northStarForms = [applicationForm, submissionForm, enquiryForm];

export const fieldsOf = (form: FormDefinition) => form.sections.flatMap((s) => s.fields);

/** Every field that travels with a form, for the copy Netlify reads (scripts/prerender.mjs). */
export const netlifyForms = northStarForms.map((form) => ({
  name: form.name,
  fields: [...fieldsOf(form).map((f) => ({ name: f.name, type: f.type })), { name: 'consent', type: 'text' }, { name: 'subject', type: 'text' }],
}));

export type FormValues = Record<string, string | string[] | boolean>;

export const schemaFor = (form: FormDefinition) =>
  z.object({
    ...Object.fromEntries(
      fieldsOf(form).map((f) => {
        if (f.type === 'checks') return [f.name, z.array(z.string()).min(f.optional ? 0 : 1, 'Pick at least one.')];
        if (f.type === 'select') return [f.name, z.string().min(1, 'Choose one from the list.')];
        const max = f.max ?? 1000;
        const text = z.string().trim().max(max, `Please keep this under ${max.toLocaleString('en-US')} characters.`);
        if (f.type === 'email') return [f.name, text.min(1, 'Enter your email address.').email('Enter an email address like name@example.com.')];
        return [f.name, f.optional ? text : text.min(1, 'Please fill this in.')];
      }),
    ),
    consent: z.literal(true, { errorMap: () => ({ message: 'Please tick this so we can read and answer it.' }) }),
  });

export const emptyValues = (form: FormDefinition): FormValues => ({
  ...Object.fromEntries(fieldsOf(form).map((f) => [f.name, f.type === 'checks' ? [] : ''])),
  consent: false,
});

const asText = (v: FormValues[string]) => (Array.isArray(v) ? v.join(', ') : v === true ? 'Yes' : String(v || ''));

/** The answers as plain text, for the email someone can send if the form can't be delivered. */
export const answersAsText = (form: FormDefinition, values: FormValues) =>
  fieldsOf(form)
    .map((f) => `${f.label}:\n${asText(values[f.name]) || '(left empty)'}`)
    .join('\n\n');

/** Resolves only when Netlify confirms it stored the form; anything else throws. */
export const sendForm = async (form: FormDefinition, values: FormValues, trap: string) => {
  const body = new URLSearchParams({
    'form-name': form.name,
    'bot-field': trap,
    subject: `North Star ${form.noun}: ${asText(values.fullName)}`,
  });
  for (const f of fieldsOf(form)) body.set(f.name, asText(values[f.name]));
  body.set('consent', `Yes: ${form.consent}`);
  const abort = new AbortController();
  const timer = window.setTimeout(() => abort.abort(), 20_000);
  try {
    const reply = await fetch(FORMS_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
      signal: abort.signal,
    });
    if (!reply.ok) throw new Error(`${form.name} was not accepted: ${reply.status}`);
  } finally {
    window.clearTimeout(timer);
  }
};
