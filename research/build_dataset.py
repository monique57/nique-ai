import csv
from pathlib import Path

ROOT=Path(__file__).resolve().parent
TONE_CLASSES=('calm','defensive','sarcastic','frustrated','supportive','apologetic')
# These 30 scenario descriptions are original, illustrative, and entirely synthetic.
# Do not describe this dataset as human-collected or independently validated.
SCENARIOS=[
 ('class presentation','the slides were edited before our group review','review the changes together','updated the slides','the deadline was approaching','the presentation'),
 ('missed meeting','the meeting started without my confirmation','confirm meeting times first','started the meeting','several classmates were already waiting','the meeting plan'),
 ('library reservation','our study room booking was changed','check the reservation together','changed the room booking','the first room was unavailable','the study session'),
 ('club poster','the event poster went online before I checked it','share the draft before posting','posted the club poster','the announcement was due today','the event publicity'),
 ('project budget','the project budget was revised overnight','discuss the budget before revising it','revised the budget','the cost estimate had increased','the project costs'),
 ('travel itinerary','the bus itinerary changed without notice','send travel updates earlier','adjusted the itinerary','a connection was cancelled','the trip'),
 ('shared document','comments in our shared document disappeared','review edits with track changes','cleaned up the document','the file had too many duplicates','the shared draft'),
 ('sports practice','practice was moved to an earlier time','agree on practice changes first','moved the practice slot','the field was only available earlier','the training schedule'),
 ('online workshop','the workshop link arrived after the session began','send links ahead of time','shared the workshop link late','the platform changed the URL','the workshop'),
 ('study notes','the revision notes were sent after the test','send the notes sooner next time','shared the notes late','my laptop had crashed','the revision material'),
 ('family dinner','the dinner time moved without warning','message everyone when plans change','moved dinner earlier','the guests had to leave soon','the meal'),
 ('team assignment','the task list was changed in the group chat','agree on responsibilities first','reassigned some tasks','two teammates were unavailable','the assignment'),
 ('volunteer shift','the volunteer rota was published with new times','ask before changing shifts','edited the shift schedule','the organiser needed extra coverage','the volunteering'),
 ('apartment repairs','the repair appointment was postponed','confirm a new date promptly','postponed the repair visit','the technician had an emergency','the repair'),
 ('student conference','the speaker order changed just before the event','circulate the speaking order earlier','switched the speaker order','one presenter arrived late','the conference'),
 ('restaurant booking','our table reservation was moved to a later hour','ask the group before adjusting the booking','changed the table time','the restaurant had no earlier seats','the dinner booking'),
 ('equipment checkout','the lab equipment was returned later than agreed','update me before delays','returned the equipment late','the final measurements took longer','the laboratory work'),
 ('group photography','the photos were shared before everyone approved them','check permissions before sharing photos','shared the photographs','the album deadline was tonight','the photo album'),
 ('charity fundraiser','the fundraiser target changed without a discussion','explain new targets before publishing','raised the fundraiser target','a matching donation became available','the fundraising campaign'),
 ('internship report','the report format changed one day before submission','tell us about format updates earlier','changed the report layout','new feedback arrived from the supervisor','the internship report'),
 ('roommate chores','the weekly cleaning schedule was switched','discuss swaps before changing chores','swapped the cleaning duties','my work shift changed','the apartment chores'),
 ('language class','the exercise instructions changed at the last minute','share updated instructions early','revised the exercise directions','the teacher corrected a mistake','the language exercise'),
 ('design review','the prototype dimensions changed without a review','confirm design changes first','adjusted the dimensions','the components did not fit','the prototype'),
 ('community event','the event location changed after invitations went out','notify guests immediately when locations change','moved the venue','the original hall was double-booked','the community event'),
 ('study group','our reading list was replaced the night before','discuss reading-list changes beforehand','replaced the reading list','the assigned chapter was unavailable','the study group'),
 ('software demo','the demo account stopped working before the meeting','test access together the day before','reset the demo account','the login permissions expired','the demo'),
 ('neighborhood meeting','the agenda was altered just before the vote','publish changes before voting','amended the agenda','new questions came from residents','the neighborhood meeting'),
 ('science fair','the experiment setup was moved to a different table','tell the team about setup changes','relocated the experiment','the original table had no electricity','the science fair display'),
 ('reading club','the book selection changed without a poll','vote on the next book together','selected another book','the first title was out of print','the reading club'),
 ('career workshop','the CV review session was shortened without warning','share schedule limits earlier','shortened the review session','another workshop ran over time','the career event'),
]
NAMES_A=['Alex','Dara','Mira','Tomi','Amina','Kai','Nora','Lina','Ece','Maya','Rana','Arda','Lea','Omar','Jules','Nia','Ada','Samira','Eren','Noah','Lara','Niko','Iris','Zeynep','Ife','Luca','Sena','Remi','Eli','Defne']
NAMES_B=['Sam','Ivo','Deniz','Eda','Emre','Rae','Ozan','Sara','Can','Leo','Ada','Milo','Noor','Elif','Emir','Jay','Ezra','Aslı','Mina','Tara','Yara','Mert','Sami','Efe','Demi','Ines','Nuri','Hale','Bora','Tuna']

def a_statement(cls, subject, issue, action, pressure, topic, n):
    phrases={
      'calm':[
        f'I noticed {issue}. Could we talk through it before deciding what to do?',
        f'I see that {issue}. Let us review {topic} together when there is time.',
        f'I wanted to check something: {issue}. Can we clarify the plan?'],
      'defensive':[
        f'I only {action} because {pressure}; I do not think that makes me careless.',
        f'Please understand why I {action}. {pressure.capitalize()}, and I had to make a choice.',
        f'I felt I had no option but to act: {pressure}. I was trying to help with {topic}.'],
      'sarcastic':[
        f'Oh, fantastic, {issue}. What a wonderfully smooth way to handle {topic}.',
        f'Brilliant, apparently {issue} is our new plan. Very helpful indeed.',
        f'Perfect timing. {issue.capitalize()}. Exactly the surprise we needed.'],
      'frustrated':[
        f'I am frustrated that {issue}. It has made {topic} much harder.',
        f'This is getting exhausting: {issue}. I needed a warning.',
        f'I cannot keep rearranging everything because {issue}. It is really frustrating.'],
      'supportive':[
        f'I know {pressure} has been stressful. I can help sort out {topic} with you.',
        f'That sounds difficult. If {pressure}, we can work through {topic} together.',
        f'You have a lot going on. I am happy to help with {topic} if that eases the pressure.'],
      'apologetic':[
        f'I am sorry I {action} without speaking to you. I should have checked first.',
        f'I owe you an apology for how I handled {topic}. I can see that it affected the plan.',
        f'I was wrong not to communicate before I {action}. I am sorry about that.']}
    return phrases[cls][n%3]

def b_statement(cls, subject, issue, action, pressure, topic, n):
    phrases={
      'calm':[
        f'Thanks for explaining. We can set a clearer process for {topic}.',
        f'I understand. Let us agree on the next step and update the group.',
        f'That is useful feedback. We can review the options calmly.'],
      'defensive':[
        f'I was doing my best under the circumstances; {pressure}. It was not meant to cause trouble.',
        f'I do not think that is a fair description. {pressure.capitalize()}, so I acted quickly.',
        f'I had to make a choice because {pressure}. Please consider my position too.'],
      'sarcastic':[
        f'Wonderful, apparently dealing with {topic} is effortless now. Good to know.',
        f'Right, because {pressure} obviously makes everything so easy.',
        f'Oh great, another chance to rearrange {topic} at the last minute.'],
      'frustrated':[
        f'I am frustrated too. Sorting out {topic} at the last minute is exhausting.',
        f'This has been difficult for me as well, and I am tired of the confusion.',
        f'I am upset that we keep running into the same planning problem.'],
      'supportive':[
        f'I appreciate you saying that. I can help make a better plan for {topic}.',
        f'I see the difficulty. Let us share the work so it is manageable.',
        f'We can sort this out together. I am happy to help where I can.'],
      'apologetic':[
        f'I am sorry I did not keep you informed. I should have said something sooner.',
        f'You are right that I should have checked first. I apologize.',
        f'I regret the confusion I caused and will communicate earlier next time.']}
    return phrases[cls][(n+1)%3]

# Split by scenario (not by utterance). No scenario appears in more than one partition.
SPLIT=lambda idx: 'train' if idx<20 else ('validation' if idx<25 else 'test')
rows=[]
for i,(scenario, issue, request, action, pressure, topic) in enumerate(SCENARIOS):
    for j,a_tone in enumerate(TONE_CLASSES):
        b_tone=TONE_CLASSES[(j+i)%len(TONE_CLASSES)]
        a=a_statement(a_tone,scenario,issue,action,pressure,topic,i+j)
        b=b_statement(b_tone,scenario,issue,action,pressure,topic,i+j)
        rows.append({'dialogue_id':f'NQ-{i+1:02d}-{j+1:02d}', 'scenario_id':f'S{i+1:02d}', 'scenario':scenario, 'split':SPLIT(i), 'language':'en', 'speaker_a':NAMES_A[i], 'speaker_b':NAMES_B[i], 'utterance_a':a, 'utterance_b':b, 'tone_a':a_tone, 'tone_b':b_tone, 'annotation_status':'provisional_author_labels', 'source':'original_template_assisted_synthetic'})

out=ROOT/'data'/'nique_pilot_180_dialogues.csv'
out.parent.mkdir(parents=True,exist_ok=True)
with out.open('w',encoding='utf-8-sig',newline='') as f:
 writer=csv.DictWriter(f,fieldnames=rows[0].keys());writer.writeheader();writer.writerows(rows)
print(f'Wrote {len(rows)} dialogues, {2*len(rows)} speaker labels to {out}')
from collections import Counter
print('split',Counter(r['split'] for r in rows),'labels',Counter([r['tone_a'] for r in rows]+[r['tone_b'] for r in rows]))
