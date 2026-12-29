'use client';

import {useState, type FormEvent} from 'react';
import {Scale, UserRound, Eye, EyeOff, KeyRound, ArrowLeft, Landmark, Wallet, Info, Building2, RotateCcw} from 'lucide-react';
import {setDemoSession} from './demo-session';
import styles from './login.module.css';

const DEMO_USER = 'demo@mizan.example';
const DEMO_CODE = 'Mizan-2026';

export default function Login() {
  const [user, setUser] = useState(DEMO_USER);
  const [code, setCode] = useState(DEMO_CODE);
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState('');
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (user.trim().toLowerCase() !== DEMO_USER || code !== DEMO_CODE) {
      setError('بيانات العرض غير صحيحة. استخدم بيانات الحساب التجريبي.');
      return;
    }
    setDemoSession(true);
  }
  function restore() {
    setUser(DEMO_USER);
    setCode(DEMO_CODE);
    setError('');
  }
  return (
    <section className={styles.screen} dir="rtl" aria-label="تسجيل دخول ميزان">
      <div className={styles.formPanel}>
        <div className={styles.brand}>
          <span className={styles.logo}><Scale size={27} strokeWidth={1.4}/></span>
          <div><strong>ميزان</strong><span>الإدارة المالية التنفيذية</span></div>
        </div>
        <div className={styles.content}>
          <div className={styles.intro}>
            <span className={styles.demoBadge}><span/>نسخة تجريبية</span>
            <h1>أهلاً بعودتك.</h1>
            <p>سجّل الدخول للاطّلاع على أرصدة شركاتك وإدارة السيولة من مكان واحد.</p>
          </div>
          <form className={styles.form} onSubmit={submit} autoComplete="off" aria-label="نموذج الدخول التجريبي">
            <label htmlFor="demo-user">البريد الإلكتروني التجريبي</label>
            <div className={styles.field}>
              <UserRound size={19} strokeWidth={1.7} aria-hidden="true"/>
              <input id="demo-user" type="email" dir="ltr" autoComplete="off" value={user} required onChange={e=>{setUser(e.target.value);setError('')}} aria-invalid={!!error}/>
            </div>
            <label htmlFor="demo-code">رمز الدخول التجريبي</label>
            <div className={styles.field}>
              <KeyRound size={19} strokeWidth={1.7} aria-hidden="true"/>
              <input id="demo-code" type={visible?'text':'password'} dir="ltr" autoComplete="off" value={code} required onChange={e=>{setCode(e.target.value);setError('')}} aria-invalid={!!error}/>
              <button className={styles.reveal} type="button" aria-label={visible?'إخفاء الرمز':'إظهار الرمز'} aria-pressed={visible} onClick={()=>setVisible(v=>!v)}>{visible?<EyeOff size={19}/>:<Eye size={19}/>}</button>
            </div>
            <button className={styles.restore} type="button" onClick={restore}><RotateCcw size={15}/> استعادة بيانات العرض</button>
            {error&&<p className={styles.error} role="alert">{error}</p>}
            <button className={styles.submit} type="submit">تسجيل الدخول <ArrowLeft size={20} strokeWidth={1.8}/></button>
          </form>
          <div className={styles.note}>
            <Info size={19} strokeWidth={1.8} aria-hidden="true"/>
            <p>هذا الحساب مخصص للتجربة. لا تدخل بيانات شخصية أو مالية حقيقية؛ الدخول هنا لا يوفر مصادقة أو حماية فعلية.</p>
          </div>
        </div>
        <div className={styles.footer}><span>ميزان</span><span>الإدارة المالية للشركات</span></div>
      </div>
      <aside className={styles.visual} aria-hidden="true">
        <div className={styles.glow}/>
        <div className={styles.ring}/>
        <div className={styles.visualContent}>
          <div className={styles.visualMark}><Scale size={32} strokeWidth={1.3}/></div>
          <h2>رؤية مالية أوضح.<br/><span>قرارات أكثر ثقة.</span></h2>
          <p>أرصدة البنوك والخزن لشركاتك في لوحة واحدة.</p>
          <div className={styles.preview}>
            <div className={styles.previewTop}><span><Building2 size={19}/> السيولة المتاحة</span><span className={styles.previewTag}>مثال توضيحي</span></div>
            <span className={styles.previewAmount} dir="ltr">8,250,000 <i>EGP</i></span>
            <div className={styles.previewBar}><span/></div>
            <div className={styles.previewDetails}>
              <div><Landmark size={18}/><span>البنوك<b dir="ltr">7,750,000</b></span></div>
              <div><Wallet size={18}/><span>الخزنة<b dir="ltr">500,000</b></span></div>
            </div>
          </div>
        </div>
        <div className={styles.visualBottom}>إدارة الأرصدة <span/> البنوك <span/> الخزن</div>
      </aside>
    </section>
  );
}
