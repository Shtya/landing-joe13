'use client';

import { Upload } from 'lucide-react';
import { useState } from 'react';
import { useAgent } from './AgentContext';
import { api } from './api';
import { Player, useToast } from './kit';
import { errorText, t } from './text';
import { toPhoneWav } from './wav';

/** The recording customers hear. It is saved as soon as a file is chosen. */
export default function Recording({ locale, recording, onSaved }) {
  const p = t(locale);
  const toast = useToast();
  const { path } = useAgent();
  const [over, setOver] = useState(false);
  const [busy, setBusy] = useState(false);

  async function upload(file) {
    if (!file) return;
    setBusy(true);
    try {
      const data = await toPhoneWav(file).catch(() => {
        throw { code: 'bad_recording' };
      });
      await api(path('recording'), { method: 'PUT', body: { data } });
      await onSaved();
      toast(p('تم حفظ التسجيل', 'Recording saved'));
    } catch (err) {
      toast(errorText(locale, err), 'bad');
    }
    setBusy(false);
  }

  return (
    <>
      {recording && <Player key={recording.src} locale={locale} src={recording.src} />}
      <div className={over ? 'dsh-drop is-over' : 'dsh-drop'} onDragEnter={() => setOver(true)} onDragLeave={() => setOver(false)} onDrop={() => setOver(false)} aria-busy={busy}>
        <Upload size={24} aria-hidden />
        <b>{busy ? p('جارٍ الحفظ…', 'Saving…') : recording ? p('استبدل التسجيل', 'Replace the recording') : p('اسحب التسجيل الصوتي هنا أو اضغط لاختياره', 'Drop the recording here or press to choose it')}</b>
        <small>{p('تسجيل من الجوال يكفي. حتى 90 ثانية، والأفضل أقل من 30.', 'A phone recording is fine. Up to 90 seconds, ideally under 30.')}</small>
        <input
          type="file"
          accept="audio/*,.m4a,.mp3,.wav,.ogg,.aac"
          disabled={busy}
          aria-label={p('ملف التسجيل', 'Recording file')}
          onChange={(e) => {
            upload(e.target.files[0]);
            e.target.value = '';
          }}
        />
      </div>
    </>
  );
}
