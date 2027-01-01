"""어원별 단어 묶음(data/roots.json)을 만든다. 사용법: python3 tools/roots.py
한 줄: 글자꼴(앞의 것이 대표, / 뒤는 화면에 이름으로 안 쓰는 꼴) | 뜻 | 단어들. 글자만 같고 어원이 다른 단어는 넣지 않는다."""
import json,os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
T='''
port|나르다|support report transport transportation export import porter portfolio portable deport deportation comport important importance importantly unimportant reporter supporter supportive reportedly purport rapport
spect spic/spec|보다|expect perspective inspector inspection inspect spectacular aspect prospect prospective prospectus prospector spectrum spectator spectacle spectacularly retrospective retrospect retrospection introspection introspective conspicuous spectral circumspect respect respectful respectable disrespect disrespectful respective respectively irrespective suspect suspicion suspicious speculate speculation speculative despicable auspice auspicious
vis vid view/vic vey|보다|vision visible invisible visibility visa visual visually visualize visualization television televise supervise supervisor supervision revise revision provision provisional provide provider evident evidence evidently video videotape advise advice advisor advisable visit visitor envisage envision vista improvise visage visionary view viewer viewpoint review reviewer preview interview interviewer interviewee survey surveyor
dict/dic|말하다|predict predictable unpredictable prediction predictive predictability dictionary dictation dictate dictator verdict addict addiction addictive contradict contradiction contradictory jurisdiction indict indictment dictum diction edict benediction indicate indicator indication indicative dedicate dedication abdicate
duc duct|이끌다|product production produce producer reproduce reproduction reproductive productive productivity unproductive counterproductive education educational educate educator reduce reduction introduce introduction introductory conduct conductor conductivity conducive semiconductor deduct deduction deductible deductive deduce induce induct induction seduce duct abduct aqueduct irreducible
tract/treat|끌다|contract contractor subcontractor contractual contraction attract attraction attractive tractor subtract subtraction abstract abstraction extract extraction distract distracted distraction traction retract detract intractable retreat
press|누르다|press pressure express expression expressive expressly depress depression depressed impress impression impressive impressionable compress compression oppress oppression oppressive suppress suppression repress repression repressive irrepressible
ject|던지다|reject rejection inject injection object objection objective project projector projection projectile subject subjective adjective eject conjecture trajectory abject
mit miss/mis|보내다|admit admission admittedly submit submission submissive permit permission permissible permissive dismiss dismissal emit emission omit omission transmit transmission transmitter neurotransmitter commit commitment commission commissioner committee subcommittee uncommitted intermittent intermission mission missionary missile remittance remission remiss emissary missive promise compromise premise
vers vert/vorc|돌다, 돌리다|universe universal university universally version converse conversation conversational conversion convert converter convertible controversy controversial anniversary reverse reversal reversible irreversible verse adverse adversely adversity adversary versatile versatility revert pervert perverse avert averse aversion vertical vertically vertigo vertebrate invertebrate advertise advertisement advertiser diverse diversity diversify diversification biodiversity divert diversion invert inverse inversely inadvertently introvert extrovert subvert subversive divorce versus traverse transverse
struct stru/stroy|쌓다, 세우다|construct construction constructive instruct instruction instructor instructive instructional structure structural restructure infrastructure superstructure destruction destructive destroy obstruct obstruction unobstructed reconstruct reconstruction instrument instrumental construe
scrib script|쓰다|describe description descriptive script subscribe subscription unsubscribe subscriber prescribe prescription manuscript inscribe inscription ascribe scripture transcribe transcript scribble circumscribe conscript proscribe postscript
graph gram|쓰다, 그리다|photograph photographer photography photographic paragraph telegraph geography geographic geographical biography biographer autobiography autobiographical bibliography graph graphic graphite choreograph choreographer choreography calligraphy monograph lithograph topography topographical demography demographic iconographic telegram diagram program grammar grammatical
pend pens|매달다, 무게를 달다|depend dependent dependence dependable independent independence independently interdependent interdependence pending suspend suspension suspense pendulum pendant impending appendix appendage perpendicular compensate compensation compensatory dispense indispensable spend expense expensive inexpensive expend expenditure pension pensioner pensive propensity stipend compendium
fer|나르다, 낳다|transfer prefer preference preferable preferably refer reference referee referendum differ difference different differently differential differentiate indifferent indifference offer suffer infer inference confer conference defer deference proliferate proliferation fertile fertility fertilize fertilizer infertile circumference conifer
tain ten tin|잡다, 지니다|maintain maintenance contain container containment obtain retain retention detain sustain sustainable sustainability sustenance entertain entertainer entertainment pertain pertinent abstain abstinence abstention tenant tenure tenacious tenacity tenet content contentment discontent continent continental continue continuous continuously continuity continual continually
cept ceiv cap/ceip cip cup|잡다, 받다|concept conceptual conception conceive inconceivable misconception preconception accept acceptable acceptance except exception exceptional receive receiver reception receptionist receptive receipt recipe recipient deceive deception deceptive perceive perception perceptive perceptible intercept capture captive captivity captivate capacity capable capability incapable participate participation participant anticipate anticipation occupy occupation occupant susceptible emancipate inception precept
fact fect fic/feat feas feit fac|만들다, 하다|fact factor factory manufacture manufacturer satisfaction satisfactory dissatisfaction perfect perfection perfectly imperfect effect effective effectively effectiveness ineffective affect affection affectionate infect infection infectious disinfect defect defective deficit deficiency deficient efficient efficiency inefficient sufficient suffice insufficient proficient proficiency facilitate facility faculty artificial artifact sacrifice beneficial benefactor beneficiary feasible feat feature defeat difficult difficulty magnificent counterfeit facile facsimile confection
pos pon/pound post|놓다|position compound component compose composition composite composer composure decompose decomposition propose proposal proposition expose exposure exposition opponent oppose opposite opposition impose pose deposit depositor posture postpone dispose disposal disposable disposition compost proponent exponent suppose supposedly supposition positive purpose purposely preposition juxtapose juxtaposition superimpose transpose depose expound
cess ced ceed|가다|process procedure proceed access accessible inaccessible accessibility exceed excess excessive exceedingly excessively succeed success successful successfully unsuccessful succession successor successive recession recede recess precede precedent unprecedented precedence predecessor procession concede concession antecedent intercede secede accede
gress grad/gred|걷다, 걸음|grade progress progressive progression progressively gradual gradually graduate graduation undergraduate postgraduate upgrade degrade degradation centigrade congress congressional aggressive aggression aggressor ingredient regress regressive transgress transgression digress digression gradient gradation
ven vent|오다|prevent prevention preventive event eventual eventually convention conventional unconventional convene convenient convenience inconvenient inconvenience adventure adventurer adventurous advent avenue revenue venue intervene intervention invent invention inventor circumvent covenant provenance contravene souvenir
cur cour/cor|달리다|current currently currency occur occurrence recur recurrence recurrent incur concur concurrent concurrence corridor excursion courier course discourse recourse precursor cursive cursory discursive curriculum extracurricular
sist sta/stit|서다|assist assistant assistance consist consistent consistently consistency inconsistent exist existence resist resistance resistant irresistible insist insistent insistence persist persistent persistence subsist subsistence status state statue station stationary stable stability stabilize unstable instability establish establishment institute institution institutional constitute constitution constituent substitute substitution constant constantly distant distance instant instance circumstance substance substantial destitute
sequ secut/su|따르다|sequence sequential consequence consequent consequently consequential inconsequential subsequent subsequently consecutive sequel persecute persecution prosecute prosecution prosecutor pursue pursuit ensue sue lawsuit execute execution executive
spir/pir|숨 쉬다|spirit spiritual inspire inspiration inspirational conspire conspiracy aspire aspiration aspirant expire respiratory respiration perspire perspiration transpire
rupt|깨다|bankrupt bankruptcy corrupt corruption disrupt disruption disruptive interrupt interruption erupt eruption rupture abrupt abruptly
flu|흐르다|influence influential fluency fluent fluid affluent affluence superfluous influx fluctuate fluctuation flux confluence effluent influenza flu
fus/fund found|붓다|confuse confusion refuse refusal refund refundable fuse fusion infuse infusion diffuse diffusion suffuse confound
form|모양|form inform information informative formal formally informal formality format formation formula formulate formulation uniform uniformly uniformity transform transformation transformer reform reformer conform conformity deform deformation misinform
sign|표시|sign signal signature signify significant significance significantly insignificant design designer designate designation assign assignment resign resignation consign insignia ensign signatory
voc vok/voi vow|부르다, 목소리|vocabulary advocate advocacy vocal vocalist vocation vocational provoke provocation provocative invoke invocation evoke evocative revoke irrevocable voice vowel equivocal unprovoked
aud/ob|듣다|audience audio audit auditor audition auditory auditorium audible obey obedient obedience disobey disobedience
phon|소리|phone telephone microphone symphony cacophony phonetic
log|말, 학문|biology biological biologist psychology psychological psychologist ecology ecological ecologist geology sociology physiology physiological pathology archaeology archaeologist archaeological technology technological logic logical logically dialogue monologue prologue epilogue eulogy apology apologize analogy analogous mythology ideology ideological anthropology anthropologist neurology zoology theological etymology meteorology genealogy chronology terminology microbiology paleontology pharmacology astrology
path|느끼다, 아프다|sympathy sympathetic sympathize empathy empathize apathy apathetic antipathy pathetic pathology pathological pathos pathogen
sens sent|느끼다|sense sensitive sensitivity sensible sensibility sensation sensational sensory sensor sensual sentiment sentimental consent resent resentment resentful dissent assent consensus nonsense insensitive sentient
cred/creed|믿다|credit creditor credible incredible incredibly credibility credential accredit accreditation creed credence credo incredulity discredit
fid/faith|믿다|confident confidence confidently confidential confidentiality confide confidant fidelity affidavit faith faithful
viv vit|살다, 생명|survive survival survivor vital vitality vitally vitamin revive revival revitalize revitalization vivid vividly vivacious
mort|죽음|mortal mortality immortal mortgage mortify mortuary
gen/gn|낳다, 태어나다|gene genetic genetics genetically genome gender generate generation regenerate regeneration generator regenerative genre genius genuine ingenious ingenuity genus genesis congenital progeny progenitor indigenous homogeneous heterogeneous hydrogen oxygen nitrogen carcinogen pathogen degenerate engender genealogy pregnant pregnancy
nat nasc/nai|태어나다|nation national nationality international nationalism multinational native nature natural naturally supernatural nascent natal innate renaissance naive
bio|생명|biology biological biologist biography biographer biographical autobiography autobiographical biochemistry antibiotic biotech symbiotic symbiosis biosphere microbiology biodiversity biodegradable
geo|땅|geography geographic geographical geology geologic geometry geometric geometrical
terr|땅|territory territorial terrain terrestrial terrace subterranean
ped pod|발|pedestrian pedal pedestal expedition expedite expedient expediency impede impediment tripod podium
manu man/main|손|manual manually manufacture manufacturer manuscript manipulate manipulation manipulative manage manager management managerial manageable maneuver maintain maintenance emancipate
corp|몸|corporation corporate incorporate incorporation corporal corporeal corpse corpus corps
cord cour|마음, 심장|accord accordance accordingly discord cordial cordially courage courageous encourage encouragement discourage record recorder
fin|끝|final finally finalist finish finite infinite infinitely infinity infinitesimal define redefine definition definite definitely definitive indefinite indefinitely confine confined confinement finale affinity unfinished
termin|끝, 경계|determine determination determinant terminal terminate termination exterminate interminable terminus indeterminate
clud clos clus/claus|닫다|include inclusion inclusive exclude exclusion exclusive exclusively conclude conclusion conclusive inconclusive close closely closet closure disclose disclosure nondisclosure enclose enclosed enclosure foreclose foreclosure preclude secluded seclusion recluse clause
solv solu/sol|풀다|solve solution resolve resolution resolute unresolved dissolve dissolution soluble insoluble solvent insolvent insolvency absolve absolute absolutely
sect/seg|자르다|section sectional subsection sector segment intersect intersection insect insecticide dissect dissection
cid cis|자르다, 죽이다|decide decision decisive indecisive decidedly precise precisely precision imprecise concise excise incision incisive herbicide insecticide pesticide fungicide homicide suicide
fract frag/fring frail|깨다|fraction fractional fracture fragment fragmentary fragile fragility infringe infringement infraction frail refraction
volv volu/vol|구르다|revolve revolution revolutionary revolutionize evolve evolution evolutionary involve involvement devolve volume voluminous revolt
mot mov mob/mom|움직이다|motion motionless motivate motivation motive motif motor emotion emotional emotionally promote promotion promoter demote remote remove removal move movement movie mobile mobility mobilize mob automobile automotive immobile moment momentum momentary locomotive commotion
pel puls|밀다|propel propeller propulsion expel expulsion compel compelling compulsion compulsive compulsory impel impulse impulsive repel repellent repulse repulsive repulsion pulse pulsate dispel
quest quir quis/quer|구하다, 묻다|question questionable unquestionably questionnaire quest request require requirement requisite prerequisite inquire inquiry inquisitive acquire acquisition conquer conqueror conquest exquisite query
rect reg/rul|바르게 하다, 다스리다|direct directly direction director directory redirect indirect indirectly correct correctly correction corrective incorrect rectangle rectangular rectify erect regular regularly irregular irregularity regularity regulate regulation regulatory deregulation region regional rule ruler regime regiment regal regent
loc|장소|local locally location locate allocate allocation relocate relocation dislocate locomotive locomotion locale locality
meter metr mens/meas|재다|measure measurement measurable meter diameter thermometer barometer perimeter parameter symmetry symmetrical asymmetrical geometry geometric metric immense immensely dimension dimensional commensurate odometer
equ|같은|equal equally equality inequality unequal equator equation equate equity inequity equitable equivalent equivocal equilibrium equanimity adequate inadequate
nov|새로운|novel novelty novelist innovate innovation innovative renovate renovation novice nova supernova
uni|하나|union reunion unit unite reunite unity unique uniquely uniqueness uniform uniformity universe universal unify unification unilateral unison
val vail|가치, 힘|value valuable invaluable valuation valid validity invalid validate valor valiant evaluate evaluation equivalent prevail prevalent prevalence avail available availability ambivalent ambivalence
vac|빈|vacation vacuum vacant vacancy vacate evacuate evacuation
grat grac/gree|기쁨, 감사|grateful gratitude gratify gratification gratuity gratuitous congratulate congratulation grace graceful gracious disgrace agree agreement agreeable disagree disagreement disagreeable
cogn gno|알다|recognize recognition recognizable cognitive cognition cognizant diagnose diagnosis diagnostic prognosis agnostic ignore ignorant ignorance
lect leg lig|고르다, 읽다|elect election elective electoral electorate select selection selective selectively collect collection collective collectively collector recollect recollection neglect negligence negligent negligible intellect intellectual intelligent intelligence intelligible diligent diligence diligently elegant elegance eligible eligibility lecture lecturer legible illegible legend legendary lectern eclectic
nounc nunc|알리다|announce announcement announcer pronounce pronunciation denounce denunciation renounce renunciation enunciate
claim clam|외치다|claim claimant proclaim proclamation exclaim exclamation acclaim reclaim reclamation disclaimer clamor
tend tens tent|뻗다, 당기다|tend tendency extend extension extensive extent attend attendance attendant attendee attention attentive intend intent intention intentional intentionally intense intensely intensity intensive intensify tension hypertension pretend pretense pretension pretentious unpretentious contend contention contentious contender superintendent portend tent
tect|덮다|protect protection protective protector protectionist detect detection detective detector detectable
serv|지키다|conserve conservation conservative conservatism conservationist conservatory preserve preservation preservative reserve reservation reservoir observe observation observer observatory observance
sid sess sed|앉다|president presidency preside resident residence residential reside session assess assessment subsidize subsidy subsidiary sediment sedimentary sedentary residue residual dissident obsess obsession supersede insidious
act|행하다, 움직이다|act action active actively activity activate activist activism deactivate actor actress react reaction reactor reactionary interact interaction interactive transaction enact enactment actual actually inactive
labor|일하다|labor laborer laborious laboriously laboratory collaborate collaboration collaborative elaborate elaborately elaboration
capit cap/chap chief cip|머리|capital capitalism capitalize captain chief chiefly chapter precipitate precipice capitulate
sci|알다|science scientific scientist conscience conscientious conscious consciousness consciously unconscious subconscious omniscient
ann enn|해, 년|annual annually semiannual biannual anniversary perennial perennially biennial centennial millennium annuity
medi/mid|가운데|medium media medieval mediate mediation mediator intermediate intermediary immediate immediately mediocre mediocrity
popul/peopl|사람들|people popular popularity population populous populace
just jud jur|법, 올바름|just justice justify justification justifiable justly injustice unjust unjustly unjustified judge judgment judicial judicious prejudice jury jurisdiction jurisprudence perjury adjudicate injure injury injured injurious
tele|멀리|television telephone telescope telegram telegraph televise teleconference telecommuting
auto|스스로|automatic automatically automobile auto automate automation automotive autobiography autobiographical autonomy autonomous autopsy autocracy
cycl|바퀴, 둥근|cycle bicycle motorcycle cyclist recycle recycling recyclable cyclical cyclone encyclopedia encyclopedic
astro aster|별|astronomer astronomy astronomical astronaut astrology asteroid asterisk disaster disastrous
hydr|물|hydrogen carbohydrate dehydrate dehydration hydraulic hydrant hydrate hydrocarbon
photo|빛|photo photograph photographer photography photographic photocopy photocopier photosynthesis
chron|시간|chronic chronicle chronology chronological synchronize synchronous anachronistic
dem|사람들|democracy democratic demographic demography epidemic pandemic endemic demagogue
liber|자유|liberal liberally liberty liberate liberated liberation
turb/troub|어지럽히다|disturb disturbance undisturbed turbulent turbulence perturb trouble troublesome troubleshoot
'''
# 순서: 쉬운 단계의 단어에 많이 나오고, 단어 안에서 꼴과 뜻이 잘 보이는 어원이 먼저
LEVEL={9:5,1:4,2:3,3:2,4:1,5:.4,6:.4,7:.1,8:0}
EASY=set('port vis graph press form sign act tele auto cycl photo uni bio dict ject just people popul fin val equ loc rupt tract struct spect scrib sens medi nov mort labor phon aud mot sci ann geo cred hydr meter sect'.split())
HARD=set('sist cess fact cept pos tain mit fer sequ pend tend cur fus gen cogn lect pel quest rect grat cord voc capit spir turb cid solv vac sid'.split())
def rank(r):
    i,nm,_,f,L=r
    return sum(LEVEL[lv[w]]*(1 if f[0] in w else .75 if any(x in w for x in nm.split(' · ')) else .45) for w in L)*(1.35 if i in EASY else .65 if i in HARD else 1)
if __name__=='__main__':
    order={};lv={}
    for f in json.load(open('data/index.json'))['files']:
        for w in json.load(open('data/'+f)):order[w['w']]=len(order);lv[w['w']]=w['lv']
    out=[];ids=set()
    for l in T.strip().split('\n'):
        f,k,ws=l.split('|');a,_,b=f.partition('/');a=a.split();L=ws.split()
        assert len(L)==len(set(L)),[w for w in L if L.count(w)>1]
        gone=[w for w in L if w not in order];L=sorted((w for w in L if w in order),key=order.get)
        if gone:print('단어장에 없음',a[0],*gone)
        odd=[w for w in L if not any(x in w for x in a+b.split())]
        if odd:print('글자꼴 확인',a[0],*odd)
        assert len(L)>=5 and a[0] not in ids,a;ids.add(a[0]);out.append([a[0],' · '.join(a),k,a+b.split(),L])
    out.sort(key=rank,reverse=True)
    json.dump(out,open('data/roots.json','w'),ensure_ascii=False,separators=(',',':'))
    A=[w for r in out for w in r[4]];print(len(out),'어원',len(A),'자리',len(set(A)),'단어')
