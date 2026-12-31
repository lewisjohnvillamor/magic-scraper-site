import sys,glob
from faster_whisper import WhisperModel
m=WhisperModel('base.en',compute_type='int8')
for f in sys.argv[1:]:
    s,_=m.transcribe(f,word_timestamps=True); print(f.split('/')[-1],' '.join(x.text.strip() for x in s))
