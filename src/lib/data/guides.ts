/**
 * Practical guides. Every religious claim is referenced, and `npm run check:refs` confirms each reference exists.
 * Where the four Sunni schools differ, the guide says so and does not pick a side.
 */
export interface GuideStep { title: string; text: string; arabic?: string; transliteration?: string; meaning?: string; refs?: string[] }
export interface GuideSection { title: string; intro?: string; steps?: GuideStep[]; points?: string[]; refs?: string[] }
export interface GuideFaq { q: string; a: string }
export interface GuideExtras { mistakes: string[]; differences?: string[]; faqs: GuideFaq[]; refs: string[]; related: string[] }
export interface Guide extends GuideExtras {
    slug: string; title: string; description: string; category: GuideCategory; minutes: number;
    summary: string[]; sections: GuideSection[];
}
export type GuideCategory = "Purification" | "Prayer" | "Special prayers" | "Fasting & charity" | "Pilgrimage" | "Life events";

export const guides: Guide[] = [
    {
        slug: "new-to-prayer", title: "New to Islam: Your First Steps", category: "Prayer", minutes: 5,
        description: "A gentle first-week plan for new Muslims and anyone returning to their faith: the shahada, purification, prayer and what to learn next.",
        summary: ["Start with the shahada and the five daily prayers.", "The five prayers begin from your first day. Pray with what you know while you learn the rest.", "Past sins are wiped away when a person enters Islam."],
        sections: [
            {
                title: "The testimony of faith", intro: "A person enters Islam by saying these words sincerely, understanding what they mean.",
                steps: [{ title: "Say the shahada", text: "Say it with belief. Witnesses are helpful for paperwork and community, but it is between you and Allah.", arabic: "أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ", transliteration: "Ash-hadu an la ilaha illallah, wa ash-hadu anna Muhammadan rasulullah", meaning: "I bear witness that there is no god but Allah, and I bear witness that Muhammad is the Messenger of Allah." }],
                refs: ["Bukhari 8", "Muslim 121"],
            },
            {
                title: "A calm first week",
                steps: [
                    { title: "Day 1: Take a full bath (ghusl)", text: "Many scholars require it on entering Islam and others recommend it. Follow the ghusl guide." },
                    { title: "Day 2: Learn wudu", text: "Then pray each prayer in its time, copying the movements. Until you know Al-Fatihah, the Prophet ﷺ taught a man who could not recite to say SubhanAllah, Alhamdulillah, La ilaha illallah and Allahu Akbar.", refs: ["Abu Dawud 832"] },
                    { title: "Days 3 and 4: Learn the movements of prayer", text: "You are already praying from day one. Now practise each position with the prayer guide." },
                    { title: "Day 5: Al-Fatihah, one line at a time", text: "Listen to it in the Quran section and repeat after the reciter." },
                    { title: "Day 6: Find people", text: "Visit a local mosque or find a teacher you trust. Learning with others is easier than learning alone." },
                    { title: "Day 7: Look back", text: "Write down one thing that helped and one question to ask." },
                ],
                refs: ["Bukhari 39", "Bukhari 1395"],
            },
        ],
        mistakes: ["Trying to change everything at once and burning out.", "Delaying prayer until your Arabic is perfect.", "Taking rulings from random short videos. Ask someone qualified."],
        faqs: [
            { q: "Do I have to change my name?", a: "No, unless the name has a bad meaning or one that contradicts Islam." },
            { q: "Do I have to make up prayers from before I was Muslim?", a: "No. Islam wipes away what came before it (Sahih Muslim 121)." },
            { q: "What if my family does not accept it?", a: "Stay kind and patient with them. The Quran asks us to keep good company with parents even when they disagree with our faith (31:15)." },
        ],
        refs: ["Bukhari 8", "Bukhari 39", "Bukhari 1395", "Muslim 121", "Abu Dawud 832", "Quran 31:15"], related: ["salah", "wudu", "ghusl"],
    },
    {
        slug: "ghusl", title: "Ghusl: The Full Bath", category: "Purification", minutes: 4,
        description: "When ghusl is required, the simple minimum and the full Sunnah method, step by step.",
        summary: ["Ghusl is required after intercourse, ejaculation, a wet dream with discharge, menstruation and postnatal bleeding.", "The minimum is intention and water reaching the whole body. Some schools also require rinsing the mouth and nose.", "Tight braids do not have to be undone after janabah."],
        sections: [
            { title: "When it is required", points: ["After intercourse, or after ejaculation.", "After a wet dream, if there is discharge.", "When menstruation or postnatal bleeding ends.", "Ghusl before Friday prayer is strongly encouraged, and some scholars consider it required."], refs: ["Quran 5:6", "Bukhari 130", "Bukhari 877"] },
            {
                title: "The Sunnah method", intro: "Aisha and Maymunah (RA) described how the Prophet ﷺ bathed.",
                steps: [
                    { title: "Intention", text: "Intend purification in your heart, and say Bismillah." },
                    { title: "Wash the hands", text: "Wash both hands first, then wash away any impurity from the private parts.", refs: ["Bukhari 248", "Bukhari 249"] },
                    { title: "Make wudu", text: "Make wudu as you do for prayer. You may leave the feet until the end, as Maymunah described.", refs: ["Bukhari 248", "Bukhari 249"] },
                    { title: "Water to the roots of the hair", text: "Run wet fingers through the roots, then pour water over the head three times.", refs: ["Bukhari 248"] },
                    { title: "Wash the whole body", text: "Pour water over the entire body, starting with the right side. Check the armpits, the navel, behind the knees and between the toes." },
                    { title: "Finish with the feet", text: "Wash them if you left them earlier.", refs: ["Bukhari 249"] },
                ],
            },
        ],
        mistakes: ["Leaving something waterproof, such as nail polish or thick waterproof make-up, on the skin or nails.", "Doubting endlessly. Once water has covered the body, stop.", "Wasting water."],
        differences: ["Intention is a condition in the Maliki, Shafi'i and Hanbali schools. In the Hanafi school it is a sunnah.", "The Maliki school also requires rubbing the skin and washing without long gaps.", "Rinsing the mouth and nose is obligatory in the Hanafi and Hanbali schools and recommended in the Maliki and Shafi'i schools.", "Many scholars say undoing braids is better at the end of menstruation, even though it is not needed after janabah."],
        faqs: [
            { q: "Does an ordinary shower count?", a: "Yes, if you intend ghusl and water reaches all of your body. Rinse your mouth and nose, rub your skin as you wash and do not leave long gaps, and you cover what each school asks for." },
            { q: "Do I need wudu after ghusl?", a: "If you made wudu as part of it and nothing broke it, no." },
            { q: "Do I have to undo my braids?", a: "Not after janabah. Umm Salamah asked this, and the Prophet ﷺ told her three handfuls of water over the head were enough (Sahih Muslim 330)." },
        ],
        refs: ["Quran 5:6", "Bukhari 130", "Bukhari 248", "Bukhari 249", "Bukhari 877", "Muslim 330"], related: ["wudu", "tayammum", "jumuah"],
    },
    {
        slug: "tayammum", title: "Tayammum: Purity Without Water", category: "Purification", minutes: 3,
        description: "How and when to use clean earth in place of wudu or ghusl when water is unavailable or harmful.",
        summary: ["Use it when there is no water, or when water would harm you.", "Touch clean earth, then wipe the face and hands. Some schools use a second touch and wipe to the elbows.", "It takes the place of both wudu and ghusl until the reason ends."],
        sections: [
            { title: "When you can use it", points: ["You cannot find enough water after looking for it.", "Using water would harm you or delay your recovery, based on medical advice or clear experience.", "It is dangerously cold and you have no way to warm the water.", "You need the little water you have for drinking."], refs: ["Quran 4:43", "Quran 5:6", "Abu Dawud 334"] },
            {
                title: "How to do it", intro: "This is the one-touch method in Sahih al-Bukhari 338, followed by the Hanbali school. In the Hanafi and Shafi'i schools, touch the earth a second time and wipe both arms up to the elbows.",
                steps: [
                    { title: "Intention", text: "Intend purification, and say Bismillah." },
                    { title: "Touch clean earth", text: "Lightly strike clean earth, sand or stone with both palms, then blow or shake off the extra dust.", refs: ["Bukhari 338"] },
                    { title: "Wipe the face", text: "Pass your palms over your whole face once.", refs: ["Bukhari 338"] },
                    { title: "Wipe the hands", text: "Wipe the back of each hand with the palm of the other.", refs: ["Bukhari 338"] },
                ],
            },
            { title: "What ends it", points: ["Anything that breaks wudu.", "Finding water, or being able to use it again."], refs: ["Abu Dawud 332", "Abu Dawud 333"] },
        ],
        mistakes: ["Rolling in dust or covering the arms in soil. The Prophet ﷺ showed that a light wipe is enough.", "Using tayammum to save time when water is available.", "Letting the prayer time pass while waiting for water. The earth was made a means of purification for us."],
        differences: ["The Hanafi and Shafi'i schools use two strikes and wipe the arms to the elbows. The Hanbali school uses one strike, wiping the face and hands.", "Some schools require dust that sticks to the hands. Others accept any natural earth surface, including stone."],
        faqs: [
            { q: "Can I pray several prayers with one tayammum?", a: "The Hanafi school allows it until it is broken. The Maliki and Shafi'i schools ask for a new one for each obligatory prayer. The Hanbali school allows several within one prayer time." },
            { q: "If I find water later, do I repeat the prayer?", a: "No, if you prayed correctly. Two companions once found water while there was still time. One repeated the prayer and one did not, and the Prophet ﷺ approved of both (Sunan Abi Dawud 338)." },
        ],
        refs: ["Quran 4:43", "Quran 5:6", "Bukhari 335", "Bukhari 338", "Abu Dawud 332", "Abu Dawud 333", "Abu Dawud 334", "Abu Dawud 338"], related: ["wudu", "ghusl", "travel-prayer"],
    },
    {
        slug: "jumuah", title: "Friday Prayer (Jumu'ah)", category: "Special prayers", minutes: 4,
        description: "Friday from start to finish: preparation, the khutbah, the prayer, the special hour and what to do if you miss it.",
        summary: ["Friday is the best day of the week.", "Bathe, go early, and stay silent during the khutbah.", "If you miss it, pray Dhuhr instead."],
        sections: [
            { title: "Who attends", points: ["It is obligatory in congregation for adult Muslim men who are resident and able.", "Women, children, travellers and the sick are not obliged. If they attend, it counts for them in place of Dhuhr."], refs: ["Quran 62:9", "Abu Dawud 1067"] },
            {
                title: "Your Friday, step by step",
                steps: [
                    { title: "Bathe and dress well", text: "Take a full bath, use perfume (for men) and wear clean clothes.", refs: ["Bukhari 877", "Bukhari 883"] },
                    { title: "Go early", text: "The earlier you arrive, the greater the reward. The hadith describes it in stages, from offering a camel down to an egg.", refs: ["Bukhari 881"] },
                    { title: "Do not push between people", text: "Sit where there is space and pray what you can.", refs: ["Bukhari 883"] },
                    { title: "Listen in silence", text: "Do not speak during the khutbah, even to tell someone else to be quiet. Put your phone away.", refs: ["Bukhari 934", "Muslim 857"] },
                    { title: "Pray two rak'ahs with the imam", text: "He recites aloud. If you catch at least one full rak'ah with him, complete the second after his salam." },
                    { title: "Look for the special hour", text: "There is a short time on Friday when dua is answered. Many scholars look for it in the last hour of the afternoon.", refs: ["Bukhari 935", "Abu Dawud 1048"] },
                    { title: "Send blessings on the Prophet ﷺ", text: "He asked us to do this often on Friday.", refs: ["Abu Dawud 1047"] },
                ],
            },
        ],
        mistakes: ["Talking or scrolling during the khutbah.", "Arriving when the prayer is about to start and stepping over people.", "Carrying on with business after the adhan. The Quran says to leave trade and come."],
        differences: ["If you catch less than one rak'ah with the imam, most schools say to complete four as Dhuhr. The Hanafi school says to complete it as Jumu'ah."],
        faqs: [
            { q: "What if I miss Jumu'ah?", a: "Pray Dhuhr: four rak'ahs, or two if you are a traveller who may shorten. Missing it repeatedly without a reason is serious, so plan your Fridays around it." },
            { q: "Can I travel on a Friday?", a: "Yes. If Jumu'ah is required of you, it is safest to leave well before its time or after praying it." },
        ],
        refs: ["Quran 62:9", "Quran 62:10", "Bukhari 877", "Bukhari 881", "Bukhari 883", "Bukhari 934", "Bukhari 935", "Muslim 854", "Muslim 857", "Abu Dawud 1047", "Abu Dawud 1048", "Abu Dawud 1067"], related: ["salah", "ghusl", "sujud-as-sahw"],
    },
    {
        slug: "travel-prayer", title: "Prayer While Travelling", category: "Special prayers", minutes: 4,
        description: "Shortening and combining prayers on a journey, with practical help for flights, trains and road trips.",
        summary: ["Dhuhr, Asr and Isha become two rak'ahs. Fajr and Maghrib do not change.", "Shortening is a gift from Allah. The Prophet ﷺ told us to accept it.", "Most schools allow combining Dhuhr with Asr and Maghrib with Isha on a journey."],
        sections: [
            { title: "Shortening (qasr)", points: ["Fajr: 2, unchanged.", "Dhuhr: 4 becomes 2.", "Asr: 4 becomes 2.", "Maghrib: 3, unchanged.", "Isha: 4 becomes 2.", "It begins once you leave the built-up area of your town. Behind a resident imam, pray the full number."], refs: ["Quran 4:101", "Muslim 686", "Bukhari 1090"] },
            { title: "Combining (jam')", intro: "The Maliki, Shafi'i and Hanbali schools allow this on a journey. In the Hanafi school, pray each one in its own time: the first near the end of its time, the next at the start of its own.", points: ["Pray Dhuhr and Asr together, in the time of either one.", "Pray Maghrib and Isha together, in the time of either one.", "Keep them in order, and shorten the four-rak'ah prayers.", "Fajr is never combined."], refs: ["Bukhari 1107", "Bukhari 1112", "Abu Dawud 1220"] },
            {
                title: "On a plane or train",
                steps: [
                    { title: "Plan before you leave", text: "Check whether you can pray before boarding or after landing, combining if your school allows it." },
                    { title: "Stand if you safely can", text: "Ask the crew about a quiet space, away from exits and service times." },
                    { title: "Otherwise pray in your seat", text: "Face the qibla if you can. Bow by leaning forward, and lean a little lower for sujood. Allah does not ask for more than you can do.", refs: ["Quran 2:286"] },
                ],
            },
        ],
        mistakes: ["Shortening Maghrib or Fajr.", "Delaying every prayer until you get home.", "Shortening when you pray behind a resident imam."],
        differences: ["Distance: many scholars use about 80 km or more.", "Length of stay: the Hanafi school lets you shorten if you plan to stay less than fifteen days. The other three set a limit of about four days but count it differently, for example whether the days of arrival and departure are included. Ask about yours before a long stay.", "Combining: the Hanafi school does not combine in one time, except at Arafah and Muzdalifah. It allows praying one prayer at the end of its time and the next at the start of its own."],
        faqs: [
            { q: "Do I pray the sunnah prayers when travelling?", a: "The Prophet ﷺ kept the two before Fajr and the Witr. The others are optional on a journey." },
            { q: "Which direction do I face on a plane?", a: "Do your best to find the qibla. If you cannot, pray towards the direction you think is most likely." },
        ],
        refs: ["Quran 2:286", "Quran 4:101", "Bukhari 1090", "Bukhari 1107", "Bukhari 1112", "Muslim 686", "Abu Dawud 1220"], related: ["salah", "tayammum", "jumuah"],
    },
    {
        slug: "sujud-as-sahw", title: "Mistakes in Prayer (Sujud as-Sahw)", category: "Prayer", minutes: 4,
        description: "Forgot a rak'ah, added one or lost count? How to fix it with the two prostrations of forgetfulness.",
        summary: ["Two extra prostrations make up for common mistakes.", "Whether you do it before or after the salam depends on your school and the mistake. Both come from the Sunnah.", "The Prophet ﷺ forgot in prayer too, so there is no shame in it."],
        sections: [
            {
                title: "What to do in each case", intro: "Each case follows the hadith it cites. The Hanafi school makes the prostrations after one salam every time.",
                steps: [
                    { title: "I lost count: was it three or four?", text: "If you have no strong feeling either way, build on the lower number and prostrate twice before the salam. If you lean clearly to one answer, the Hanafi and some other scholars say to act on it, complete the prayer and prostrate after the salam.", refs: ["Muslim 571", "Bukhari 401"] },
                    { title: "I forgot the first sitting", text: "If you have fully stood up, carry on. Make two prostrations before the salam.", refs: ["Bukhari 1224"] },
                    { title: "I prayed an extra rak'ah", text: "If you realise during it, sit down straight away. If you realise after finishing, make two prostrations.", refs: ["Bukhari 1226"] },
                    { title: "I ended the prayer too early", text: "If you realise soon after, get up, complete what is missing, give salam, then make two prostrations.", refs: ["Bukhari 1229"] },
                    { title: "I missed a pillar, such as a ruku or sujood", text: "The prostrations alone do not replace a pillar. Go back to it, or replace that rak'ah, then make the two prostrations." },
                ],
            },
            {
                title: "How to do it",
                steps: [
                    { title: "Before the salam", text: "Finish the tashahhud, say Allahu Akbar, prostrate twice with a short sitting between, then give salam." },
                    { title: "After the salam", text: "Give salam, say Allahu Akbar, prostrate twice, then give salam again." },
                ],
                refs: ["Bukhari 1224", "Bukhari 1226"],
            },
        ],
        mistakes: ["Starting the whole prayer again because of a small doubt.", "Doing it for passing thoughts. Distraction alone does not require it.", "Acting on constant doubts. If they come in every prayer, scholars advise ignoring them."],
        differences: ["The Hanafi school does it after one salam, the Shafi'i school before the salam. The Maliki and Hanbali schools choose according to the type of mistake. All of these are valid."],
        faqs: [
            { q: "What if I remember after leaving the prayer?", a: "If it was very recent, do it. If a long time has passed, many scholars say the prayer is still valid as long as no pillar was missed." },
            { q: "What if I make a mistake behind the imam?", a: "Follow the imam. You do not prostrate separately for your own small mistakes." },
        ],
        refs: ["Muslim 571", "Muslim 572", "Bukhari 401", "Bukhari 1224", "Bukhari 1226", "Bukhari 1229"], related: ["salah", "jumuah", "travel-prayer"],
    },
    {
        slug: "tahajjud-witr", title: "Tahajjud and Witr", category: "Special prayers", minutes: 4,
        description: "How to pray at night, how many rak'ahs, how to end with Witr and a realistic way to begin.",
        summary: ["Night prayer is the best prayer after the obligatory ones.", "Pray in twos and finish with an odd number, the Witr.", "Two short rak'ahs you keep are better than a long night you give up."],
        sections: [
            { title: "Why the night", points: ["In the last third of every night, Allah asks: who is calling on Me, so that I may answer him?", "The Prophet ﷺ called it the best prayer after the obligatory prayers.", "Its time runs from after Isha until Fajr begins, and the last third is best."], refs: ["Bukhari 1145", "Muslim 1163", "Quran 17:79"] },
            {
                title: "How to pray it",
                steps: [
                    { title: "Pray two by two", text: "Give salam after every two rak'ahs. There is no required number.", refs: ["Bukhari 990"] },
                    { title: "Stay longer in sujood", text: "Ask Allah for what you need. Scholars differ on using a language other than Arabic inside the prayer, so if you are unsure, make that dua after the salam.", refs: ["Muslim 482"] },
                    { title: "End with Witr", text: "Make Witr the last prayer of your night: one or three rak'ahs, or more in odd numbers.", refs: ["Bukhari 998"] },
                    { title: "Add the qunut dua in Witr", text: "The Prophet ﷺ taught these words to his grandson al-Hasan (RA).", arabic: "اللَّهُمَّ اهْدِنِي فِيمَنْ هَدَيْتَ وَعَافِنِي فِيمَنْ عَافَيْتَ وَتَوَلَّنِي فِيمَنْ تَوَلَّيْتَ وَبَارِكْ لِي فِيمَا أَعْطَيْتَ وَقِنِي شَرَّ مَا قَضَيْتَ إِنَّكَ تَقْضِي وَلَا يُقْضَى عَلَيْكَ وَإِنَّهُ لَا يَذِلُّ مَنْ وَالَيْتَ وَلَا يَعِزُّ مَنْ عَادَيْتَ تَبَارَكْتَ رَبَّنَا وَتَعَالَيْتَ", transliteration: "Allahumma ihdini fiman hadayt, wa 'afini fiman 'afayt, wa tawallani fiman tawallayt, wa barik li fima a'tayt, wa qini sharra ma qadayt, innaka taqdi wa la yuqda 'alayk, wa innahu la yadhillu man walayt, wa la ya'izzu man 'adayt, tabarakta Rabbana wa ta'alayt.", meaning: "O Allah, guide me among those You have guided, grant me well-being among those You have granted it, take me into Your care among those in Your care, bless me in what You have given, and protect me from the evil of what You have decreed. You decree and none decrees over You. Whoever You befriend is not humiliated, and whoever You oppose is not honoured. Blessed are You, our Lord, and Exalted.", refs: ["Abu Dawud 1425"] },
                ],
            },
            { title: "A plan you can keep", points: ["Week 1: pray Witr before you sleep, every night.", "Week 2: set your alarm 15 minutes before Fajr, twice.", "Week 3: two rak'ahs and Witr before Fajr, three nights.", "If you fear you will not wake, pray Witr before sleeping."], refs: ["Muslim 755", "Bukhari 6464"] },
        ],
        mistakes: ["Staying up so late for it that you miss Fajr.", "Starting with eight long rak'ahs and stopping after three nights.", "Praying Witr twice in one night."],
        differences: ["Witr is necessary (wajib) in the Hanafi school and a strongly emphasised sunnah in the others.", "The Hanafi school prays three rak'ahs with one salam. Others often pray two, then one."],
        faqs: [
            { q: "Do I have to sleep first?", a: "Tahajjud usually means prayer after some sleep, but any voluntary prayer after Isha counts as night prayer." },
            { q: "I prayed Witr and then woke up. What now?", a: "Pray in twos as you wish, and do not repeat Witr." },
        ],
        refs: ["Quran 17:79", "Bukhari 990", "Bukhari 998", "Bukhari 1145", "Bukhari 6464", "Muslim 482", "Muslim 755", "Muslim 1163", "Abu Dawud 1425"], related: ["salah", "istikhara", "fasting"],
    },
    {
        slug: "istikhara", title: "Istikhara: Asking Allah to Choose", category: "Special prayers", minutes: 3,
        description: "The prayer for guidance before a decision, with the full dua in Arabic, transliteration and meaning.",
        summary: ["Two voluntary rak'ahs, then the dua.", "Use it for permissible choices, big or small.", "Do not wait for a dream. Take the next sensible step and trust Allah."],
        sections: [
            {
                title: "How to pray it", intro: "Jabir (RA) said the Prophet ﷺ taught them istikhara for all matters, the way he taught them a surah of the Quran.",
                steps: [
                    { title: "Think and consult first", text: "Gather facts and ask people you trust. The Quran tells us to consult, then to rely on Allah.", refs: ["Quran 3:159"] },
                    { title: "Pray two rak'ahs", text: "Any two that are not obligatory, outside the times when voluntary prayer is disliked.", refs: ["Bukhari 1166"] },
                    { title: "Read the dua", text: "Say it after the prayer. When you reach \"this matter\" (hadhal-amr), name your decision.", arabic: "اللَّهُمَّ إِنِّي أَسْتَخِيرُكَ بِعِلْمِكَ وَأَسْتَقْدِرُكَ بِقُدْرَتِكَ، وَأَسْأَلُكَ مِنْ فَضْلِكَ الْعَظِيمِ، فَإِنَّكَ تَقْدِرُ وَلَا أَقْدِرُ وَتَعْلَمُ وَلَا أَعْلَمُ وَأَنْتَ عَلَّامُ الْغُيُوبِ، اللَّهُمَّ إِنْ كُنْتَ تَعْلَمُ أَنَّ هَذَا الْأَمْرَ خَيْرٌ لِي فِي دِينِي وَمَعَاشِي وَعَاقِبَةِ أَمْرِي فَاقْدُرْهُ لِي وَيَسِّرْهُ لِي ثُمَّ بَارِكْ لِي فِيهِ، وَإِنْ كُنْتَ تَعْلَمُ أَنَّ هَذَا الْأَمْرَ شَرٌّ لِي فِي دِينِي وَمَعَاشِي وَعَاقِبَةِ أَمْرِي فَاصْرِفْهُ عَنِّي وَاصْرِفْنِي عَنْهُ، وَاقْدُرْ لِي الْخَيْرَ حَيْثُ كَانَ ثُمَّ أَرْضِنِي بِهِ", transliteration: "Allahumma inni astakhiruka bi'ilmika, wa astaqdiruka biqudratika, wa as'aluka min fadlikal-'azim, fa innaka taqdiru wa la aqdiru, wa ta'lamu wa la a'lamu, wa anta 'allamul-ghuyub. Allahumma in kunta ta'lamu anna hadhal-amra khayrun li fi dini wa ma'ashi wa 'aqibati amri, faqdurhu li wa yassirhu li, thumma barik li fih. Wa in kunta ta'lamu anna hadhal-amra sharrun li fi dini wa ma'ashi wa 'aqibati amri, fasrifhu 'anni wasrifni 'anhu, waqdur liyal-khayra haythu kana, thumma ardini bih.", meaning: "O Allah, I ask You for what is best through Your knowledge, and for ability through Your power, and I ask You from Your great bounty. You are able and I am not, You know and I do not, and You are the Knower of the unseen. O Allah, if You know this matter to be good for me in my religion, my livelihood and the outcome of my affairs, then decree it for me, make it easy for me and bless me in it. And if You know this matter to be bad for me in my religion, my livelihood and the outcome of my affairs, then turn it away from me and turn me away from it, decree for me what is good wherever it is, and make me content with it.", refs: ["Bukhari 1166"] },
                    { title: "Move forward", text: "Take the step that seems right. If the way closes, trust that too." },
                ],
            },
        ],
        mistakes: ["Waiting for a dream or a colour. The hadith does not mention one.", "Using it to ask about something that is forbidden, or whether to do something obligatory.", "Asking someone else to do it for you. The Prophet ﷺ taught the person who has the decision to pray it."],
        faqs: [
            { q: "Can I repeat it?", a: "Yes. Repeating a dua is good, and you can pray istikhara again while you are undecided." },
            { q: "What if I am on my period?", a: "You can make the dua without the prayer." },
            { q: "Can I read the dua from my phone?", a: "Yes. You are saying it after the prayer, so reading it is fine." },
        ],
        refs: ["Quran 3:159", "Bukhari 1166", "Bukhari 6382"], related: ["tahajjud-witr", "salah"],
    },
    {
        slug: "eid", title: "Eid: Prayer and Sunnahs", category: "Special prayers", minutes: 4,
        description: "The morning of Eid, how the prayer works in different schools, Zakat al-Fitr and the takbir.",
        summary: ["Two rak'ahs with extra takbirs, then the khutbah.", "Pay Zakat al-Fitr before the Eid al-Fitr prayer.", "Eat before Eid al-Fitr prayer."],
        sections: [
            {
                title: "The morning of Eid",
                steps: [
                    { title: "Give Zakat al-Fitr (Eid al-Fitr only)", text: "Give one sa' of staple food for each person in the household. That is a measure of volume, about 2.5 to 3 kg depending on the food. The Hanafi school also allows its value in money. Give it before the prayer.", refs: ["Bukhari 1503", "Abu Dawud 1609"] },
                    { title: "Bathe and wear your best", text: "Choose clean, modest clothes." },
                    { title: "Eat dates before Eid al-Fitr", text: "The Prophet ﷺ ate an odd number of dates before going out. For Eid al-Adha, many scholars recommend eating after the prayer.", refs: ["Bukhari 953"] },
                    { title: "Say the takbir on the way", text: "A widely used wording is below.", arabic: "اللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ لَا إِلَٰهَ إِلَّا اللَّهُ وَاللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ وَلِلَّهِ الْحَمْدُ", transliteration: "Allahu Akbar, Allahu Akbar, la ilaha illallah, wallahu Akbar, Allahu Akbar, wa lillahil-hamd", meaning: "Allah is the Greatest, Allah is the Greatest. There is no god but Allah. Allah is the Greatest, Allah is the Greatest, and to Allah belongs all praise.", refs: ["Quran 2:185"] },
                    { title: "Bring the whole family", text: "The Prophet ﷺ told women and girls to come out on Eid. Those not praying attend the gathering and the dua.", refs: ["Bukhari 974", "Bukhari 324"] },
                    { title: "Go home by another road", text: "This was his practice.", refs: ["Bukhari 986"] },
                ],
            },
            { title: "The prayer", points: ["Two rak'ahs in congregation, with no adhan or iqamah.", "Extra takbirs are said in each rak'ah. Follow your imam's number.", "The khutbah comes after the prayer. Staying is recommended, though the Prophet ﷺ allowed people to leave."], refs: ["Muslim 885", "Abu Dawud 1155", "Bukhari 956", "Bukhari 964", "Abu Dawud 1149"] },
        ],
        mistakes: ["Delaying Zakat al-Fitr until after the prayer. Its special reward is lost, but you should still pay it.", "Fasting on the day of Eid. It is not allowed."],
        differences: ["Extra takbirs: seven in the first rak'ah and five in the second is the practice of most schools. The Hanafi school says three in each.", "The Eid prayer is wajib in the Hanafi school, a communal obligation in the Hanbali school and a strongly emphasised sunnah in the Maliki and Shafi'i schools."],
        faqs: [
            { q: "What if I miss the Eid prayer?", a: "Many scholars allow praying two rak'ahs on your own or with family. The Hanafi school does not make it up individually." },
            { q: "Do we have to fast six days after Ramadan?", a: "They are optional. The Prophet ﷺ said that fasting Ramadan and then six days of Shawwal is like fasting perpetually (Sahih Muslim 1164)." },
        ],
        refs: ["Quran 2:185", "Bukhari 324", "Bukhari 953", "Bukhari 956", "Bukhari 964", "Bukhari 974", "Bukhari 986", "Bukhari 1503", "Muslim 885", "Muslim 1164", "Abu Dawud 1149", "Abu Dawud 1609"], related: ["fasting", "zakat", "hajj"],
    },
];

/** Extra depth for the original guides, shown under their existing content. */
export const guideExtras: Record<string, GuideExtras> = {
    salah: {
        mistakes: ["Rushing. Each position needs a moment of stillness.", "Letting the elbows rest on the floor in sujood.", "Moving ahead of the imam."],
        faqs: [
            { q: "What if I don't know Arabic yet?", a: "Learn Al-Fatihah first, line by line, and pray with what you know while you learn." },
            { q: "What if I miss a prayer?", a: "Pray it as soon as you remember or wake up, then continue with the current prayer." },
            { q: "Can I pray sitting down?", a: "If you cannot stand, sit. If you cannot sit, pray lying down. In an obligatory prayer, sit only when standing is truly hard." },
            { q: "What if I lose count?", a: "Build on the lower number, or on your stronger judgement if you have one, then make two extra prostrations. The guide on mistakes in prayer explains when." },
        ],
        refs: ["Quran 4:103", "Bukhari 528", "Bukhari 631", "Bukhari 1117", "Bukhari 597", "Muslim 482", "Muslim 571"], related: ["wudu", "sujud-as-sahw", "travel-prayer"],
    },
    wudu: {
        mistakes: ["Leaving dry spots on the heels or elbows.", "Leaving nail polish on. Water has to reach the nail.", "Washing more than three times, or leaving the tap running."],
        differences: ["Touching the opposite sex, touching the private parts and bleeding are treated differently by the schools. Follow the school you know, and ask if you are unsure.", "Wiping the head: the Maliki and Hanbali schools wipe all of it, and the Hanafi and Shafi'i schools accept a part."],
        faqs: [
            { q: "What breaks wudu?", a: "Using the toilet, passing wind, deep sleep and losing consciousness. The schools differ on some other things." },
            { q: "I'm not sure whether I broke it. What now?", a: "You still have wudu until you are certain. The Prophet ﷺ said not to leave the prayer unless you hear a sound or notice a smell (Sahih al-Bukhari 137)." },
            { q: "Do I have to wash everything three times?", a: "Once is the minimum for the washed parts. Three times is the Sunnah." },
            { q: "Is there a dua afterwards?", a: "Yes, the shahada. The Prophet ﷺ said the eight gates of Paradise are opened for the one who says it after wudu (Sahih Muslim 234)." },
        ],
        refs: ["Quran 5:6", "Bukhari 135", "Bukhari 137", "Bukhari 157", "Bukhari 159", "Muslim 234", "Muslim 244", "Abu Dawud 203"], related: ["ghusl", "tayammum", "salah"],
    },
    fasting: {
        mistakes: ["Skipping suhoor. There is blessing in it.", "Delaying iftar after sunset.", "Keeping away from food but not from lying, backbiting and arguing."],
        differences: ["The Hanafi school allows the intention for a Ramadan fast until before Islamic midday, which is halfway between dawn and sunset. The others require it before dawn.", "Pregnant and nursing women who do not fast make up the days. Some schools also ask for feeding a poor person in certain cases, and a view reported from Ibn Abbas is feeding alone."],
        faqs: [
            { q: "I forgot I was fasting and ate. Is my fast broken?", a: "No, according to most scholars. Complete your fast. The Prophet ﷺ said it was Allah who fed you (Sahih al-Bukhari 1933). The Maliki school asks you to make up a Ramadan day. If you remembered you were fasting but swallowed something by accident, ask a scholar, because schools differ." },
            { q: "Who makes up missed days?", a: "Anyone ill or travelling, and women who missed days because of menstruation or postnatal bleeding. Those with a permanent illness or old age feed a poor person for each day." },
            { q: "I have a medical condition. Should I fast?", a: "Ask your doctor before Ramadan, particularly if you have diabetes, are pregnant or take daily medicine. Allah intends ease for you (2:185)." },
            { q: "Do injections or eye drops break the fast?", a: "Most contemporary scholars say non-nutritional injections do not. Opinions vary on drops, so ask a scholar you trust." },
        ],
        refs: ["Quran 2:183", "Quran 2:184", "Quran 2:185", "Quran 2:187", "Bukhari 1901", "Bukhari 1903", "Bukhari 1923", "Bukhari 1933", "Bukhari 1957", "Muslim 335", "Muslim 1164", "Abu Dawud 2357", "Abu Dawud 2454"], related: ["eid", "tahajjud-witr", "zakat"],
    },
    zakat: {
        mistakes: ["Paying 2.5% without checking whether you reach nisab.", "Counting your home, car and personal belongings. They are not included.", "Giving it to a general cause that is not one of the eight categories."],
        differences: ["Gold jewellery in regular use: the Hanafi school counts it. The other three generally do not.", "Nisab for cash: many scholars use the silver value because it helps more people in need. Others use gold.", "Debts: most schools deduct debts that are due. The Shafi'i school generally does not."],
        faqs: [
            { q: "How much is nisab?", a: "The hadith mention 200 silver dirhams and 20 gold dinars, commonly taken as about 612 g of silver or 87 g of gold. Some scholars use 595 g and 85 g." },
            { q: "When do I pay?", a: "For cash, gold, silver and trade goods, once a lunar year has passed on wealth that reached nisab. Schools differ if it dips below in between. Zakat on crops is due at harvest (Quran 6:141)." },
            { q: "Can I give zakat to family?", a: "Yes, to relatives you are not already obliged to support, such as siblings, cousins, aunts and uncles. Generally not to your parents, children or wife, because you already support them. Some scholars make an exception for helping them with a debt." },
            { q: "Is Zakat al-Fitr the same thing?", a: "No. It is a small amount of food given for each person before the Eid al-Fitr prayer." },
        ],
        refs: ["Quran 2:277", "Quran 9:60", "Quran 9:103", "Bukhari 1395", "Bukhari 1405", "Bukhari 1454", "Abu Dawud 1573"], related: ["eid", "fasting"],
    },
    hajj: {
        mistakes: ["Leaving Arafah before sunset.", "Pushing or hurting people to touch the Black Stone. Pointing to it is enough.", "Travelling without the required permit, or without learning the rites first."],
        differences: ["The three types are Tamattu', Qiran and Ifrad. The steps here fit most closely with Tamattu', the one most people coming from abroad perform.", "Some details, such as the time for stoning, differ between schools. Follow your group's scholar."],
        faqs: [
            { q: "Who has to go?", a: "Every adult Muslim who can afford it and is physically able, once in a lifetime (Quran 3:97)." },
            { q: "What if I break a rule of ihram?", a: "Some things need a compensation (fidyah). Ask your group's scholar on the spot." },
            { q: "Can a woman on her period perform Hajj?", a: "Yes. She does everything except tawaf, which she does once she is pure (Sahih al-Bukhari 305)." },
        ],
        refs: ["Quran 2:197", "Quran 3:97", "Bukhari 305", "Bukhari 1521", "Bukhari 1773"], related: ["umrah", "eid", "travel-prayer"],
    },
    umrah: {
        mistakes: ["Passing the miqat without ihram. On a flight, get ready before boarding.", "Starting tawaf anywhere other than the line of the Black Stone.", "Reciting so loudly in tawaf that you disturb others."],
        faqs: [
            { q: "How long does Umrah take?", a: "Usually three to six hours, depending on the crowds." },
            { q: "What if my wudu breaks during tawaf?", a: "Most scholars say to renew it. Many allow you to continue from where you stopped." },
            { q: "Is Umrah obligatory?", a: "The Shafi'i and Hanbali schools consider it obligatory once in a lifetime. The Hanafi and Maliki schools consider it an emphasised sunnah." },
        ],
        refs: ["Quran 2:125", "Quran 2:158", "Quran 2:196", "Quran 2:201", "Bukhari 1773"], related: ["hajj", "ghusl", "travel-prayer"],
    },
    janazah: {
        mistakes: ["Delaying the burial without need.", "Wailing or tearing clothes. Quiet tears are natural, and the Prophet ﷺ wept too.", "Leaving the family without help. Bring them food and ask what they need."],
        differences: ["The Hanafi and Maliki schools do not require Al-Fatihah in the funeral prayer. The Hanafi school recites the opening supplication after the first takbir.", "Most give one salam to the right. The Hanafi and Shafi'i schools give two."],
        faqs: [
            { q: "Is there ruku or sujood in Janazah prayer?", a: "No. You stand for the whole prayer, with four takbirs." },
            { q: "What if I join late?", a: "Join the imam and follow him. After his salam, complete the takbirs you missed. Schools differ on what to recite in them." },
            { q: "What do I say to the family?", a: "The Prophet ﷺ told his grieving daughter that what Allah takes and gives belongs to Him, everything has a fixed term, and to be patient and hope for reward (Sahih al-Bukhari 1284)." },
        ],
        refs: ["Bukhari 1284", "Bukhari 1303", "Bukhari 1315", "Bukhari 1325", "Bukhari 1335", "Muslim 948", "Muslim 963"], related: ["salah", "wudu"],
    },
};

export interface GuideCard { slug: string; title: string; description: string; category: GuideCategory; minutes: number }

export const guideCards: GuideCard[] = [
    { slug: "salah", title: "Prayer (Salah)", category: "Prayer", minutes: 8, description: "The five daily prayers step by step, with notes for all four schools and a rak'ah table." },
    ...guides.filter((g) => g.category === "Prayer").map(toCard),
    { slug: "wudu", title: "Ablution (Wudu)", category: "Purification", minutes: 4, description: "The steps of wudu, what breaks it and the dua that follows." },
    ...guides.filter((g) => g.category === "Purification").map(toCard),
    ...guides.filter((g) => g.category === "Special prayers").map(toCard),
    { slug: "fasting", title: "Fasting (Sawm)", category: "Fasting & charity", minutes: 5, description: "Intention, suhoor, iftar, who is excused and how to make up missed days." },
    { slug: "zakat", title: "Zakat", category: "Fasting & charity", minutes: 5, description: "Nisab, what counts, who receives it and a calculator to work it out." },
    { slug: "hajj", title: "Hajj", category: "Pilgrimage", minutes: 8, description: "Day by day, from the 8th to the 13th of Dhul-Hijjah." },
    { slug: "umrah", title: "Umrah", category: "Pilgrimage", minutes: 6, description: "Ihram, tawaf, sa'i and finishing, with the duas for each step." },
    { slug: "janazah", title: "Funeral (Janazah)", category: "Life events", minutes: 5, description: "The rights of the deceased and how to pray the funeral prayer." },
];

function toCard({ slug, title, description, category, minutes }: Guide): GuideCard {
    return { slug, title, description, category, minutes };
}
