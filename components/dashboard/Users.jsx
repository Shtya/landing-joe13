'use client';

import { Ban, CircleCheck, Ellipsis, Headset, KeyRound, Pencil, RefreshCw, ShieldCheck, UserCog, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { ADMIN, EMPLOYEE, SUPER } from '@/lib/agent/roles';
import { api, useApi } from './api';
import { Badge, Button, Card, Choice, Code, Confirm, Dialog, Empty, Field, Input, Loading, Menu, PageHead, PasswordInput, Problem, SearchInput, Select, Table, Title, useToast } from './kit';
import { errorText, num, t, when } from './text';

const ROLE = {
  [SUPER]: { ar: 'سوبر أدمن', en: 'Super admin' },
  [ADMIN]: { ar: 'أدمن', en: 'Admin' },
  [EMPLOYEE]: { ar: 'موظف', en: 'Employee' },
};
const MIN = 8;

/** Easy to read out: no letters that look alike. */
function makePassword() {
  const letters = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789';
  return [...crypto.getRandomValues(new Uint32Array(12))].map((n) => letters[n % letters.length]).join('');
}

/** Everyone who leads a team, each followed by their employees. */
function byTeam(users) {
  const rank = { [SUPER]: 0, [ADMIN]: 1 };
  const leads = users.filter((u) => u.role !== EMPLOYEE).sort((a, b) => rank[a.role] - rank[b.role]);
  const known = new Set(leads.map((u) => u.id));
  return [
    ...leads.flatMap((lead) => [lead, ...users.filter((u) => u.role === EMPLOYEE && u.admin_id === lead.id).map((u) => ({ ...u, under: true }))]),
    ...users.filter((u) => u.role === EMPLOYEE && !known.has(u.admin_id)),
  ];
}

/** Brought into view: the form can be taller than its panel. */
const Refused = ({ locale, error }) =>
  error && (
    <div ref={(el) => el?.scrollIntoView({ block: 'nearest' })}>
      <Problem locale={locale} error={error} />
    </div>
  );

/** The super admin's list of every account, or an admin's own team. */
export default function Users({ locale, role }) {
  const p = t(locale);
  const toast = useToast();
  const all = role === SUPER;
  const { data, error, reload } = useApi('users', 30000);
  const [search, setSearch] = useState('');
  const [show, setShow] = useState('');
  const [editing, setEditing] = useState(null); // {} for a new account
  const [keyFor, setKeyFor] = useState(null);
  const [stopping, setStopping] = useState(null);
  const [handover, setHandover] = useState(null); // what to pass on to the person

  const users = data?.users || [];
  const leads = [ADMIN, SUPER].flatMap((r) => users.filter((u) => u.role === r));
  const nameOf = (id) => users.find((u) => u.id === id)?.name;
  const term = search.trim().toLowerCase();
  const filtered = Boolean(term || show);
  const rows = (filtered ? users : byTeam(users)).filter((u) => (!term || `${u.name} ${u.email}`.toLowerCase().includes(term)) && (!show || (show === 'suspended' ? u.status === 'suspended' : u.role === show)));

  const setStatus = (user, status, done) =>
    api(`users/${user.id}/status`, { method: 'PUT', body: { status } }).then(
      () => {
        toast(done);
        return reload();
      },
      (err) => toast(errorText(locale, err), 'bad'),
    );

  const addButton = (
    <Button icon={UserPlus} onClick={() => setEditing({})}>
      {all ? p('إضافة مستخدم', 'Add user') : p('إضافة موظف', 'Add employee')}
    </Button>
  );
  const actions = (u) => {
    const me = u.id === data.me;
    return [
      { icon: Pencil, label: p('تعديل', 'Edit'), onClick: () => setEditing(u) },
      { icon: KeyRound, label: p('تغيير كلمة المرور', 'Reset password'), onClick: () => setKeyFor(u) },
      !me && { node: <hr /> },
      !me &&
        (u.status === 'suspended'
          ? { icon: CircleCheck, label: p('تفعيل', 'Activate'), onClick: () => setStatus(u, 'active', p('تم تفعيل الحساب', 'Account activated')) }
          : { icon: Ban, label: p('إيقاف', 'Suspend'), danger: true, onClick: () => setStopping(u) }),
    ];
  };
  const chats = (n) => (n ? p(`${num(n)} محادثة`, `${num(n)} ${n === 1 ? 'chat' : 'chats'}`) : '–');

  const columns = [
    {
      key: 'name',
      label: p('الاسم', 'Name'),
      cell: (u) => (
        <div className={u.under ? 'dsh-under' : undefined}>
          <Title onClick={() => setEditing(u)} sub={<bdi>{u.email}</bdi>}>
            <bdi>{u.name}</bdi>
            {u.id === data.me && <> {p('(أنت)', '(you)')}</>}
          </Title>
        </div>
      ),
    },
    all && {
      key: 'role',
      label: p('الصلاحية', 'Role'),
      cell: (u) => (
        <span>
          {ROLE[u.role]?.[locale]}
          {u.role === EMPLOYEE && (
            <small className="dsh-sub">
              {nameOf(u.admin_id) ? (
                <>
                  {p('مع', 'Under')} <bdi>{nameOf(u.admin_id)}</bdi>
                </>
              ) : (
                p('بلا أدمن', 'No admin')
              )}
            </small>
          )}
        </span>
      ),
    },
    { key: 'status', label: p('الحالة', 'Status'), cell: (u) => (u.status === 'suspended' ? <Badge tone="bad">{p('موقوف', 'Suspended')}</Badge> : <Badge tone="good">{p('نشط', 'Active')}</Badge>) },
    { key: 'chats', label: p('واتساب', 'WhatsApp'), cell: (u) => (u.numbers ? p(`أرقام مربوطة: ${num(u.numbers)}`, `${num(u.numbers)} linked ${u.numbers === 1 ? 'number' : 'numbers'}`) : chats(u.chats)) },
    { key: 'seen', label: p('آخر دخول', 'Last sign-in'), cell: (u) => <span className="dsh-dim">{u.last_login_at ? when(locale, u.last_login_at) : p('لم يدخل بعد', 'Not yet')}</span> },
    {
      key: 'more',
      label: '',
      end: true,
      cell: (u) => <Menu label={u.name} items={actions(u)} trigger={(props) => <Button {...props} kind="ghost" size="small" icon={Ellipsis} label={p(`خيارات ${u.name}`, `Options for ${u.name}`)} />} />,
    },
  ].filter(Boolean);

  return (
    <>
      <PageHead
        locale={locale}
        title={all ? p('المستخدمون', 'Users') : p('فريقي', 'My team')}
        about={
          all
            ? p('كل حسابات الداشبورد: من يدخل، وما صلاحيته، ومع أي أدمن يعمل.', 'Every dashboard account: who can sign in, what they can do, and which admin they work with.')
            : p('موظفوك في واتساب. عيّن لهم المحادثات من داخل المحادثة نفسها، وكل موظف يرى المحادثات المعيّنة له فقط.', 'Your WhatsApp employees. Assign chats to them from inside a chat; each one sees only the chats assigned to them.')
        }
      >
        {users.length > 0 && addButton}
      </PageHead>
      <Problem locale={locale} error={error} />
      {!data && !error && <Loading locale={locale} />}
      {data && !users.length && (
        <Empty title={p('لا يوجد موظفون بعد', 'No employees yet')} action={addButton}>
          {p('أضف موظفًا، ثم افتح أي محادثة في واتساب وعيّنها له.', 'Add an employee, then open any WhatsApp chat and assign it to them.')}
        </Empty>
      )}
      {users.length > 0 && (
        <Card flush>
          <div className="dsh-tools">
            <SearchInput locale={locale} value={search} onChange={setSearch} placeholder={p('ابحث بالاسم أو البريد', 'Search by name or email')} />
            <Select
              locale={locale}
              label={p('عرض', 'Show')}
              value={show}
              onChange={setShow}
              options={[
                { value: '', label: p('الكل', 'Everyone') },
                ...(all ? [ADMIN, EMPLOYEE, SUPER].map((r) => ({ value: r, label: ROLE[r][locale] })) : []),
                { value: 'suspended', label: p('الموقوفون', 'Suspended') },
              ]}
            />
          </div>
          <Table rows={rows} columns={columns} empty={p('لا توجد نتيجة.', 'No match.')} />
        </Card>
      )}

      {editing && (
        <Editor
          locale={locale}
          user={editing.id ? editing : null}
          all={all}
          isMe={editing.id === data.me}
          leads={leads.filter((u) => u.id !== editing.id)}
          onClose={() => setEditing(null)}
          onSaved={(made) => {
            setEditing(null);
            if (made) setHandover(made);
            else toast(p('تم الحفظ', 'Saved'));
            reload();
          }}
        />
      )}
      {keyFor && (
        <NewPassword
          locale={locale}
          user={keyFor}
          isMe={keyFor.id === data.me}
          onClose={() => setKeyFor(null)}
          onSaved={(made) => {
            setKeyFor(null);
            if (keyFor.id === data.me) toast(p('تم تغيير كلمة المرور', 'Password changed'));
            else setHandover(made);
            reload();
          }}
        />
      )}
      {handover && <Handover locale={locale} {...handover} onClose={() => setHandover(null)} />}
      {stopping && (
        <Confirm
          locale={locale}
          danger
          title={p('إيقاف هذا الحساب؟', 'Suspend this account?')}
          action={p('إيقاف', 'Suspend')}
          onConfirm={() => setStatus(stopping, 'suspended', p('تم إيقاف الحساب', 'Account suspended'))}
          onClose={() => setStopping(null)}
        >
          <p>
            {p('سيخرج', '')} <bdi>{stopping.name}</bdi> {p('من كل الأجهزة فورًا ولن يستطيع الدخول حتى تفعّل الحساب. لا يُحذف شيء.', 'will be signed out everywhere now and cannot sign in until you activate the account. Nothing is deleted.')}
          </p>
          {stopping.role === EMPLOYEE && stopping.chats > 0 && <p>{p(`المحادثات المعيّنة له (${num(stopping.chats)}) تبقى باسمه حتى تعيّنها لغيره.`, `Chats assigned to them (${num(stopping.chats)}) stay with them until you assign them to someone else.`)}</p>}
        </Confirm>
      )}
    </>
  );
}

const Actions = ({ locale, form, busy, label, onClose }) => (
  <>
    <Button type="submit" form={form} busy={busy}>
      {label}
    </Button>
    <Button kind="quiet" onClick={onClose}>
      {t(locale)('إلغاء', 'Cancel')}
    </Button>
  </>
);

/** Sends the form, and keeps it open with the reason when the server refuses. */
function useSave(onSaved) {
  const [state, setState] = useState({ busy: false, error: null });
  const save = async (event, send, made) => {
    event.preventDefault();
    setState({ busy: true, error: null });
    try {
      await send();
      onSaved(made);
    } catch (error) {
      setState({ busy: false, error });
    }
  };
  return { ...state, save };
}

function PasswordField({ locale, value, onChange, hint }) {
  const p = t(locale);
  return (
    <Field
      label={p('كلمة المرور', 'Password')}
      hint={hint || p(`${MIN} أحرف على الأقل.`, `At least ${MIN} characters.`)}
      aside={
        <Button kind="ghost" size="small" icon={RefreshCw} onClick={() => onChange(makePassword())}>
          {p('اقتراح كلمة مرور', 'Suggest one')}
        </Button>
      }
    >
      <PasswordInput locale={locale} value={value} onChange={(e) => onChange(e.target.value)} minLength={MIN} maxLength={200} autoComplete="new-password" required />
    </Field>
  );
}

function Editor({ locale, user, all, isMe, leads, onClose, onSaved }) {
  const p = t(locale);
  const admins = leads.filter((u) => u.role === ADMIN);
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    password: '',
    role: user?.role || EMPLOYEE,
    adminId: user?.admin_id || (admins.length === 1 ? admins[0].id : ''), // with several, it is asked for
  });
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));
  const { busy, error, save } = useSave(onSaved);
  const submit = (event) => {
    const { password, ...rest } = form;
    const body = { ...rest, adminId: form.role === EMPLOYEE ? form.adminId || null : null, ...(user ? {} : { password }) };
    return save(event, () => api(user ? `users/${user.id}` : 'users', { method: user ? 'PUT' : 'POST', body }), user ? null : { email: form.email, password, isNew: true });
  };
  const moved = user?.role === EMPLOYEE && user.chats > 0 && (form.role !== EMPLOYEE || form.adminId !== user.admin_id);

  return (
    <Dialog
      locale={locale}
      side
      title={user ? p('تعديل الحساب', 'Edit account') : all ? p('إضافة مستخدم', 'Add user') : p('إضافة موظف', 'Add employee')}
      onClose={onClose}
      actions={<Actions locale={locale} form="dsh-user" busy={busy} label={user ? p('حفظ', 'Save') : p('إضافة', 'Add')} onClose={onClose} />}
    >
      <form id="dsh-user" className="dsh-stack" onSubmit={submit}>
        <Field label={p('الاسم', 'Name')}>
          <Input value={form.name} onChange={(e) => set('name')(e.target.value)} minLength={2} maxLength={80} autoComplete="off" required />
        </Field>
        <Field label={p('البريد الإلكتروني', 'Email')} hint={p('يسجّل الدخول به.', 'They sign in with it.')}>
          <Input type="email" dir="ltr" value={form.email} onChange={(e) => set('email')(e.target.value)} maxLength={200} autoComplete="off" required />
        </Field>
        {!user && <PasswordField locale={locale} value={form.password} onChange={set('password')} />}
        {all && !isMe && (
          <Choice
            label={p('الصلاحية', 'Role')}
            value={form.role}
            onChange={set('role')}
            options={[
              { value: EMPLOYEE, icon: Headset, label: ROLE[EMPLOYEE][locale], about: p('يرد في واتساب على المحادثات المعيّنة له فقط.', 'Answers only the WhatsApp chats assigned to them.') },
              { value: ADMIN, icon: UserCog, label: ROLE[ADMIN][locale], about: p('يربط أرقام واتساب، ويدير الحملات وموظفيه، ويعيّن لهم المحادثات.', 'Links WhatsApp numbers, runs campaigns and their own employees, and assigns chats to them.') },
              { value: SUPER, icon: ShieldCheck, label: ROLE[SUPER][locale], about: p('كل ما سبق، ويدير كل المستخدمين وصلاحياتهم.', 'All of that, and manages every user and role.') },
            ]}
          />
        )}
        {all && form.role === EMPLOYEE && (
          <Field label={p('يعمل مع الأدمن', 'Works under')} hint={p('هذا الأدمن فقط يعيّن له محادثات أرقامه.', 'Only this admin can assign chats from their numbers to them.')}>
            <Select
              locale={locale}
              value={form.adminId}
              onChange={set('adminId')}
              placeholder={p('اختر الأدمن', 'Choose an admin')}
              options={leads.map((u) => ({ value: u.id, label: u.name, about: `${ROLE[u.role][locale]}, ${u.email}` }))}
            />
          </Field>
        )}
        {moved && <p className="dsh-dim">{p(`المحادثات المعيّنة له الآن (${num(user.chats)}) ترجع إلى الأدمن الحالي بلا تعيين.`, `The chats assigned to them now (${num(user.chats)}) go back to the current admin, unassigned.`)}</p>}
        <Refused locale={locale} error={error} />
      </form>
    </Dialog>
  );
}

function NewPassword({ locale, user, isMe, onClose, onSaved }) {
  const p = t(locale);
  const [password, setPassword] = useState('');
  const { busy, error, save } = useSave(onSaved);
  return (
    <Dialog
      locale={locale}
      title={p('تغيير كلمة المرور', 'Reset password')}
      about={<bdi>{user.name}</bdi>}
      onClose={onClose}
      actions={<Actions locale={locale} form="dsh-key" busy={busy} label={p('تغيير', 'Change')} onClose={onClose} />}
    >
      <form id="dsh-key" className="dsh-stack" onSubmit={(e) => save(e, () => api(`users/${user.id}/password`, { method: 'PUT', body: { password } }), { email: user.email, password })}>
        <PasswordField
          locale={locale}
          value={password}
          onChange={setPassword}
          hint={
            isMe
              ? p(`${MIN} أحرف على الأقل. ستخرج من الأجهزة الأخرى.`, `At least ${MIN} characters. Your other devices are signed out.`)
              : p(`${MIN} أحرف على الأقل. سيخرج من كل الأجهزة ويدخل بالكلمة الجديدة.`, `At least ${MIN} characters. They are signed out everywhere and sign in with the new one.`)
          }
        />
        <Problem locale={locale} error={error} />
      </form>
    </Dialog>
  );
}

/** Shown once: the password is kept only as a hash. */
function Handover({ locale, email, password, isNew, onClose }) {
  const p = t(locale);
  return (
    <Dialog
      locale={locale}
      title={isNew ? p('تمت إضافة الحساب', 'Account added') : p('تم تغيير كلمة المرور', 'Password changed')}
      about={p('أرسل هذه البيانات لصاحب الحساب. لن تظهر كلمة المرور مرة أخرى.', 'Send these to the person. The password is not shown again.')}
      onClose={onClose}
      actions={<Button onClick={onClose}>{p('تم', 'Done')}</Button>}
    >
      <Code locale={locale}>{`${window.location.origin}/${locale}/dashboard/login\n${email.trim().toLowerCase()}\n${password}`}</Code>
    </Dialog>
  );
}
