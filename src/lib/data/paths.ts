/**
 * Micro-learning paths. Each lesson takes two or three minutes.
 * Every claim carries a reference; `npm run check:refs` fails the build if one does not exist.
 * Quran wording follows Saheeh International. Hadith are paraphrased from the cited narration.
 */
export interface QuizQuestion { question: string; options: string[]; answer: number; why: string }
export interface Lesson {
    slug: string;
    title: string;
    minutes: number;
    verse: { text: string; ref: string };
    body: string[];
    refs: string[];
    action: string;
    reflect: string;
    quiz: QuizQuestion[];
}
export interface LearningPath { slug: string; title: string; description: string; lessons: Lesson[] }

export const learningPaths: LearningPath[] = [
    {
        slug: "foundations",
        title: "Foundations of Faith",
        description: "Seven short lessons on intention, prayer, remembrance and returning to Allah.",
        lessons: [
            {
                slug: "intention", title: "It starts with intention", minutes: 2,
                verse: { text: "And I did not create the jinn and mankind except to worship Me.", ref: "Quran 51:56" },
                body: [
                    "The first hadith in Sahih al-Bukhari is about something nobody else can see. The Prophet ﷺ taught that deeds are judged by intentions, and that each person receives what they intended.",
                    "Two people can do the same act and carry away different rewards. One gives charity to be noticed. Another gives the same amount for Allah's sake.",
                    "It also means ordinary things can become worship. Working to provide for your family, or resting so you can wake for Fajr, changes when you mean it for Allah.",
                ],
                refs: ["Bukhari 1"],
                action: "Before one ordinary task today, pause and make your intention for Allah.",
                reflect: "Which part of my daily routine could become worship if I changed why I do it?",
                quiz: [
                    { question: "According to the first hadith in Sahih al-Bukhari, what are deeds judged by?", options: ["How difficult they are", "The intention behind them", "How many people benefit"], answer: 1, why: "The narration of Umar (RA) says the reward of deeds depends on intentions." },
                    { question: "Why did Allah create jinn and mankind, according to Quran 51:56?", options: ["To worship Him", "To build the earth", "To test the angels"], answer: 0, why: "The verse says they were created only to worship Him." },
                ],
            },
            {
                slug: "five-pillars", title: "The five pillars", minutes: 2,
                verse: { text: "Allah intends for you ease and does not intend for you hardship.", ref: "Quran 2:185" },
                body: [
                    "The Prophet ﷺ described Islam as built on five things: testifying that none has the right to be worshipped but Allah and that Muhammad is His Messenger, establishing prayer, giving zakat, performing Hajj, and fasting Ramadan.",
                    "The pillars reach every part of life: belief, the body, wealth, time and travel. They also come with room for human limits. A traveller shortens the prayer, a sick person makes up the fast later, and Hajj is for those who are able.",
                    "The Prophet ﷺ said that the religion is easy, and that whoever overburdens himself in it will not be able to continue that way.",
                ],
                refs: ["Bukhari 8", "Bukhari 39"],
                action: "Pick the pillar you feel weakest in and read its guide in this app.",
                reflect: "Where am I making the religion harder on myself than it needs to be?",
                quiz: [
                    { question: "Which of these is one of the five pillars?", options: ["Reading the whole Quran each month", "Giving zakat", "Praying Tahajjud"], answer: 1, why: "Zakat is one of the five. The other two are recommended acts." },
                    { question: "What did the Prophet ﷺ say about overburdening yourself in religion?", options: ["It brings double reward", "It is required in Ramadan", "You will not be able to continue that way"], answer: 2, why: "Sahih al-Bukhari 39 teaches moderation and steadiness." },
                ],
            },
            {
                slug: "prayer-river", title: "A river at your door", minutes: 2,
                verse: { text: "Indeed, prayer prohibits immorality and wrongdoing, and the remembrance of Allah is greater.", ref: "Quran 29:45" },
                body: [
                    "The Prophet ﷺ asked his companions to imagine a river at someone's door, in which he bathed five times a day. Would any dirt remain on him? They said no. He told them the five prayers are like that: Allah wipes away sins through them. Another hadith adds the condition that major sins are avoided. Those need their own repentance.",
                    "The image is gentle. It assumes we get dirty, and that we keep coming back to be cleaned.",
                    "If you miss the feeling of closeness, remember the place where it is nearest. The Prophet ﷺ said that a servant is closest to his Lord while in prostration, so make dua there.",
                ],
                refs: ["Bukhari 528", "Muslim 233", "Muslim 482"],
                action: "In one prayer today, stay in your last sujood for one extra dua.",
                reflect: "What do I most want to ask Allah for in sujood today?",
                quiz: [
                    { question: "What did the Prophet ﷺ compare the five daily prayers to?", options: ["A river you bathe in five times a day", "A shield in battle", "A lamp in a dark house"], answer: 0, why: "Sahih al-Bukhari 528: as the river leaves no dirt, the prayers wipe away sins." },
                    { question: "When is a servant closest to his Lord?", options: ["While standing", "While in prostration", "After the salam"], answer: 1, why: "Sahih Muslim 482 says so, and tells us to make dua in it." },
                ],
            },
            {
                slug: "living-with-quran", title: "Living with the Quran", minutes: 2,
                verse: { text: "The month of Ramadan is that in which was revealed the Quran, a guidance for the people and clear proofs of guidance.", ref: "Quran 2:185" },
                body: [
                    "The Prophet ﷺ said the best of people are those who learn the Quran and teach it. You do not need to be a scholar to belong to that group. Teaching a child one short surah counts as teaching.",
                    "He also told us to recite it, because it will come on the Day of Resurrection interceding for those who recited it.",
                    "A small amount every day builds a bond that a rare long session cannot. One page, or even a few verses with their meaning, is a real start.",
                ],
                refs: ["Bukhari 5027", "Muslim 804"],
                action: "Read five verses today with their translation, slowly.",
                reflect: "Which verse has stayed with me the longest, and why?",
                quiz: [
                    { question: "Who are the best of people, according to Sahih al-Bukhari 5027?", options: ["Those who memorise the most hadith", "Those who learn the Quran and teach it", "Those who fast the most"], answer: 1, why: "The hadith joins learning with teaching." },
                    { question: "What will the Quran do on the Day of Resurrection?", options: ["Intercede for those who recited it", "Be recited by the angels only", "Be returned to the earth"], answer: 0, why: "Sahih Muslim 804 describes it interceding for its reciters." },
                ],
            },
            {
                slug: "remembrance", title: "A heart that remembers", minutes: 2,
                verse: { text: "Unquestionably, by the remembrance of Allah hearts are assured.", ref: "Quran 13:28" },
                body: [
                    "The Prophet ﷺ compared someone who remembers his Lord and someone who does not to the living and the dead. Remembrance is what keeps the heart alive.",
                    "One simple habit comes straight after each prayer: SubhanAllah 33 times, Alhamdulillah 33 times and Allahu Akbar 33 times, then completing the hundred with La ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamd, wa huwa ala kulli shay'in qadir.",
                    "The narration says the sins of the one who does this are forgiven, even if they are like the foam of the sea. Scholars explain this as minor sins. Major sins need repentance, and wrongs done to people must be put right.",
                ],
                refs: ["Bukhari 6407", "Muslim 597"],
                action: "Say the 33-33-33 after your next prayer. The Tasbih counter can keep count.",
                reflect: "At what time of day does my heart feel most restless?",
                quiz: [
                    { question: "What completes the hundred after 33 SubhanAllah, 33 Alhamdulillah and 33 Allahu Akbar?", options: ["Astaghfirullah", "La ilaha illallahu wahdahu la sharika lah...", "Another Alhamdulillah"], answer: 1, why: "That is the wording in Sahih Muslim 597." },
                    { question: "What are hearts assured by, according to Quran 13:28?", options: ["Success", "Good company", "The remembrance of Allah"], answer: 2, why: "The verse says hearts find rest in the remembrance of Allah." },
                ],
            },
            {
                slug: "returning", title: "The door is open", minutes: 2,
                verse: { text: "Do not despair of the mercy of Allah. Indeed, Allah forgives all sins.", ref: "Quran 39:53" },
                body: [
                    "This verse is addressed to people who have transgressed against themselves. Allah still calls them \"My servants\", and tells them not to despair.",
                    "The Prophet ﷺ told people to turn to Allah in repentance, and said that he himself did so a hundred times a day.",
                    "Repentance means leaving the sin, regretting it, and deciding not to go back to it. If it took something from another person, it also means giving it back or asking their pardon. If you slip, repent again.",
                ],
                refs: ["Muslim 2702"],
                action: "Say Astaghfirullah slowly, ten times, thinking of one specific thing.",
                reflect: "What would I leave behind if I truly believed I was forgiven?",
                quiz: [
                    { question: "How does Allah address those who have sinned in Quran 39:53?", options: ["O wrongdoers", "O My servants", "O people of the earth"], answer: 1, why: "He calls them His servants before telling them not to despair." },
                    { question: "How often did the Prophet ﷺ say he sought repentance?", options: ["Once a week", "After each prayer only", "A hundred times a day"], answer: 2, why: "This is in Sahih Muslim 2702." },
                ],
            },
            {
                slug: "small-and-steady", title: "Small and steady", minutes: 2,
                verse: { text: "So whoever does an atom's weight of good will see it.", ref: "Quran 99:7" },
                body: [
                    "The deed most loved by Allah, the Prophet ﷺ said, is the most regular one, even if it is little.",
                    "That is freeing. You do not have to overhaul your life this week. Two rak'ahs you keep are better for your heart than twenty you abandon by Friday.",
                    "Surah Az-Zalzalah gives the other half: nothing good is too small to be seen. You have finished this path. Choose one small thing from it and keep it.",
                ],
                refs: ["Bukhari 6464"],
                action: "Choose one deed small enough to do every day for the next month.",
                reflect: "What is the one small deed I am choosing, and when in the day will I do it?",
                quiz: [
                    { question: "Which deeds are most beloved to Allah?", options: ["The largest ones", "The most regular, even if little", "Those done in public"], answer: 1, why: "Sahih al-Bukhari 6464." },
                    { question: "What does Quran 99:7 say about an atom's weight of good?", options: ["Whoever does it will see it", "It is overlooked", "It counts only in Ramadan"], answer: 0, why: "Nothing good is lost, however small." },
                ],
            },
        ],
    },
    {
        slug: "character",
        title: "Beautiful Character",
        description: "Seven everyday situations, from anger to neighbours, and what the Sunnah asks of us.",
        lessons: [
            {
                slug: "cheerful-face", title: "A cheerful face", minutes: 2,
                verse: { text: "So by mercy from Allah, you were lenient with them. And if you had been rude and harsh in heart, they would have disbanded from about you.", ref: "Quran 3:159" },
                body: [
                    "The Prophet ﷺ told Abu Dharr not to look down on any good deed, even meeting your brother with a cheerful face.",
                    "People gathered around the Prophet ﷺ because of his gentleness. The Quran says so directly: harshness would have driven them away.",
                    "The first people who deserve that gentleness are the ones at home, who usually get us at our most tired.",
                ],
                refs: ["Muslim 2626"],
                action: "Greet the first person you see at home today with a real smile.",
                reflect: "Who gets the least patient version of me?",
                quiz: [
                    { question: "Which good deed did the Prophet ﷺ say not to look down on?", options: ["Meeting your brother with a cheerful face", "Writing long letters", "Winning a debate"], answer: 0, why: "Sahih Muslim 2626." },
                    { question: "According to Quran 3:159, what would have made people leave the Prophet ﷺ?", options: ["Poverty", "Harshness", "Distance"], answer: 1, why: "The verse credits his gentleness to Allah's mercy." },
                ],
            },
            {
                slug: "anger", title: "Who is really strong", minutes: 2,
                verse: { text: "Who restrain anger and who pardon the people, and Allah loves the doers of good.", ref: "Quran 3:134" },
                body: [
                    "The strong person, the Prophet ﷺ said, is not the one who throws others down. The strong one controls himself when angry.",
                    "The verse describes three steps: hold back the anger, pardon the person, then do good. Holding back is where it begins, and it is already praised.",
                    "This does not mean accepting harm in silence. You can be firm, set a limit or ask for help without letting anger speak for you.",
                ],
                refs: ["Bukhari 6114"],
                action: "Next time you feel heat rising, stay silent for ten seconds before you answer.",
                reflect: "What usually sets off my anger, and what sits underneath it?",
                quiz: [
                    { question: "Who is strong, according to Sahih al-Bukhari 6114?", options: ["The best wrestler", "The one who never feels anger", "The one who controls himself in anger"], answer: 2, why: "The hadith praises control. It does not say anger is never felt." },
                    { question: "Which pair of actions does Quran 3:134 praise?", options: ["Restraining anger and pardoning people", "Avoiding people and staying silent", "Winning and forgiving"], answer: 0, why: "Both are named among the qualities of those who do good." },
                ],
            },
            {
                slug: "backbiting", title: "Guarding the tongue", minutes: 2,
                verse: { text: "And do not spy or backbite each other. Would one of you like to eat the flesh of his brother when dead? You would detest it.", ref: "Quran 49:12" },
                body: [
                    "The Quran uses a shocking picture for a very common habit. Speaking about someone who is not there to answer is like harming someone who cannot defend himself.",
                    "The verse starts earlier, with suspicion. Assumption leads to spying, and spying leads to talk. Stopping at the first step is easiest.",
                    "The Prophet ﷺ gave a rule that covers every conversation: whoever believes in Allah and the Last Day should speak good or keep quiet.",
                ],
                refs: ["Bukhari 6018"],
                action: "Once today, change the subject when a conversation turns to someone absent.",
                reflect: "Whose name comes up most when I complain?",
                quiz: [
                    { question: "What does Quran 49:12 compare backbiting to?", options: ["Stealing at night", "Eating the flesh of your dead brother", "Breaking a promise"], answer: 1, why: "The image shows how serious a common habit is." },
                    { question: "What should someone who believes in Allah and the Last Day do when speaking?", options: ["Speak good or keep quiet", "Speak only when asked", "Speak softly"], answer: 0, why: "Sahih al-Bukhari 6018." },
                ],
            },
            {
                slug: "parents", title: "Not even \"uff\"", minutes: 2,
                verse: { text: "Say not to them \"uff,\" and do not repel them but speak to them a noble word.", ref: "Quran 17:23" },
                body: [
                    "Allah places good treatment of parents right after worshipping Him alone. Then He names the smallest sound of irritation and forbids it.",
                    "The verse speaks about parents reaching old age, when roles reverse and patience is tested most.",
                    "The next verse teaches a dua for them: \"My Lord, have mercy upon them as they brought me up when I was small.\" Muslims make it for their parents in life and after death. If your parents are not Muslim, be kind to them and ask Allah to guide them while they live.",
                ],
                refs: ["Quran 17:24"],
                action: "Call or sit with a parent today, or make this dua for them.",
                reflect: "What did my parents carry for me that I only understood later?",
                quiz: [
                    { question: "What does Quran 17:23 forbid us from saying to our parents?", options: ["No", "Uff", "Later"], answer: 1, why: "Even the smallest sound of annoyance is named." },
                    { question: "What dua does Quran 17:24 teach for parents?", options: ["My Lord, have mercy upon them as they brought me up when I was small", "My Lord, increase me in knowledge", "My Lord, make me patient"], answer: 0, why: "It asks for the same mercy they once showed." },
                ],
            },
            {
                slug: "neighbours", title: "The people next door", minutes: 2,
                verse: { text: "The believers are but brothers, so make settlement between your brothers.", ref: "Quran 49:10" },
                body: [
                    "Not harming your neighbour is tied to faith itself in the hadith: whoever believes in Allah and the Last Day should not harm his neighbour.",
                    "The Prophet ﷺ also said that none of us truly believes until he wishes for his brother what he wishes for himself.",
                    "Start with the basics: noise, parking, rubbish, a greeting. Then look for a need you could quietly meet.",
                ],
                refs: ["Bukhari 6018", "Bukhari 13"],
                action: "Learn a neighbour's name, or send some food next door.",
                reflect: "Would my neighbours say life is easier because I live here?",
                quiz: [
                    { question: "What should a believer wish for his brother?", options: ["What he wishes for himself", "What his brother asks for", "Only success in religion"], answer: 0, why: "Sahih al-Bukhari 13." },
                    { question: "What does the hadith connect with belief in Allah and the Last Day?", options: ["Owning a large home", "Not harming one's neighbour", "Travelling often"], answer: 1, why: "Sahih al-Bukhari 6018." },
                ],
            },
            {
                slug: "forgiving", title: "The honour in forgiving", minutes: 2,
                verse: { text: "Repel evil by that which is better; and thereupon, the one whom between you and him is enmity will become as though he was a devoted friend.", ref: "Quran 41:34" },
                body: [
                    "We often fear that forgiving will make us look weak. The Prophet ﷺ said the opposite: Allah increases a person in honour through forgiving.",
                    "In the same hadith he said charity does not decrease wealth, and that whoever humbles himself for Allah is raised by Him. In all three, what looks like a loss is not one.",
                    "Forgiving someone does not always mean trusting them again straight away, or staying where you are being hurt.",
                ],
                refs: ["Muslim 2588"],
                action: "Think of one small grudge and let it go, for Allah's sake.",
                reflect: "What am I still carrying that I would be lighter without?",
                quiz: [
                    { question: "What does Allah increase through forgiving others?", options: ["Wealth", "Honour", "Followers"], answer: 1, why: "Sahih Muslim 2588." },
                    { question: "According to the same hadith, what does charity not do?", options: ["Decrease wealth", "Reach the poor", "Need an intention"], answer: 0, why: "Charity does not decrease wealth." },
                ],
            },
            {
                slug: "gratitude", title: "Thank Allah, thank people", minutes: 2,
                verse: { text: "If you are grateful, I will surely increase you.", ref: "Quran 14:7" },
                body: [
                    "The Prophet ﷺ said that whoever does not thank people has not thanked Allah. Blessings usually reach us through somebody's hands.",
                    "He also described the believer's life as good in every case. When something pleasing happens he is thankful, and that is good for him. When hardship comes he is patient, and that is good for him.",
                    "Gratitude does not mean pretending everything is fine. Patience and gratitude can live in the same day.",
                ],
                refs: ["Abu Dawud 4811", "Muslim 2999"],
                action: "Thank one person today for something specific they did.",
                reflect: "Which three blessings did I not notice this week?",
                quiz: [
                    { question: "What does thanking people have to do with thanking Allah?", options: ["Nothing", "Whoever does not thank people has not thanked Allah", "It replaces it"], answer: 1, why: "Sunan Abi Dawud 4811." },
                    { question: "What is good for the believer in hardship?", options: ["Patience", "Silence", "Avoiding people"], answer: 0, why: "Sahih Muslim 2999 names gratitude in ease and patience in hardship." },
                ],
            },
        ],
    },
    {
        slug: "quran-stories",
        title: "Stories from the Quran",
        description: "Seven moments from the lives of the prophets, told from the Quran, with one detail from Sahih al-Bukhari.",
        lessons: [
            {
                slug: "yusuf-well", title: "Yusuf and the well", minutes: 3,
                verse: { text: "So patience is most fitting. And Allah is the one sought for help against that which you describe.", ref: "Quran 12:18" },
                body: [
                    "A boy tells his father about a dream: eleven stars, the sun and the moon, all prostrating to him. His father Ya'qub warns him not to tell his brothers. (12:4-5)",
                    "Jealousy had already grown in them. They took Yusuf out, put him down a well, and came home at night weeping, with false blood on his shirt. (12:15-18)",
                    "Ya'qub did not believe the story. His answer was patience, and turning to Allah for help. And in the well itself, Allah inspired Yusuf that he would one day tell them about this. The story was not over.",
                ],
                refs: ["Quran 12:4", "Quran 12:15", "Quran 12:18"],
                action: "Say \"Allah is the one sought for help\" about one thing you cannot fix today.",
                reflect: "When did something that felt like a well turn out to be a path?",
                quiz: [
                    { question: "What did Yusuf (AS) see in his dream?", options: ["Seven cows", "Eleven stars, the sun and the moon", "A great ship"], answer: 1, why: "Quran 12:4. The cows come later, in the king's dream." },
                    { question: "How did Ya'qub (AS) respond to the false blood?", options: ["With patience, seeking Allah's help", "By believing the story", "By leaving his home"], answer: 0, why: "Quran 12:18." },
                ],
            },
            {
                slug: "yusuf-prison", title: "Yusuf chooses prison", minutes: 3,
                verse: { text: "My Lord, prison is more to my liking than that to which they invite me.", ref: "Quran 12:33" },
                body: [
                    "In Egypt, the wife of the man who had taken him in tried to seduce him behind locked doors. He sought refuge in Allah and ran for the door. (12:23-25)",
                    "When the pressure grew, he asked Allah for prison rather than sin. He also admitted that without Allah's help he might give in. He was honest about himself.",
                    "In prison he kept his character. Fellow prisoners said they saw him as a doer of good, and before he interpreted their dreams he called them to worship Allah alone. (12:36-40)",
                ],
                refs: ["Quran 12:23", "Quran 12:33", "Quran 12:36"],
                action: "Remove one thing from your phone or your day that makes a sin easier.",
                reflect: "Where do I need Allah's help instead of my own willpower?",
                quiz: [
                    { question: "What did Yusuf (AS) prefer over what they invited him to?", options: ["Exile", "Prison", "Poverty"], answer: 1, why: "Quran 12:33." },
                    { question: "How did his fellow prisoners describe him?", options: ["As a doer of good", "As a prince", "As a stranger"], answer: 0, why: "Quran 12:36." },
                ],
            },
            {
                slug: "yusuf-forgives", title: "No blame upon you today", minutes: 3,
                verse: { text: "No blame will there be upon you today. May Allah forgive you; and He is the most merciful of the merciful.", ref: "Quran 12:92" },
                body: [
                    "Years later Yusuf was in charge of Egypt's storehouses, and hungry travellers came asking for grain. They were his brothers. He knew them, but they did not know him. (12:58)",
                    "When he finally told them who he was, he credited Allah's favour, and said that Allah does not waste the reward of those who are mindful of Him and patient. (12:90)",
                    "He had every power to punish them. He forgave them on the same day and prayed for their forgiveness. His father, who had told his sons never to despair of relief from Allah, held him again. (12:87, 12:99)",
                ],
                refs: ["Quran 12:58", "Quran 12:87", "Quran 12:90", "Quran 12:92", "Quran 12:99"],
                action: "Make dua for someone who once hurt you.",
                reflect: "If I had the power to get even, what would I choose?",
                quiz: [
                    { question: "What did Yusuf (AS) say to his brothers when they recognised him?", options: ["You will be judged", "No blame will there be upon you today", "Return what you took"], answer: 1, why: "Quran 12:92." },
                    { question: "What did Ya'qub (AS) tell his sons not to despair of?", options: ["Relief from Allah", "Finding food", "The king's kindness"], answer: 0, why: "Quran 12:87." },
                ],
            },
            {
                slug: "musa-shade", title: "Musa in the shade", minutes: 2,
                verse: { text: "My Lord, indeed I am, for whatever good You would send down to me, in need.", ref: "Quran 28:24" },
                body: [
                    "Musa had fled Egypt in fear for his life. At the well of Madyan he saw two women holding back their flock while other shepherds watered theirs. (28:23)",
                    "He was a tired stranger with troubles of his own. He watered their animals anyway, asked them for nothing, and went back to the shade.",
                    "There he made one of the most humble duas in the Quran. One of the two women then came back with an invitation from her father, and Musa found safety, work and a family. (28:25-28)",
                ],
                refs: ["Quran 28:23", "Quran 28:24", "Quran 28:25"],
                action: "Help one person today without mentioning it to anyone.",
                reflect: "What good am I in need of right now? Ask for it in these words.",
                quiz: [
                    { question: "What did Musa (AS) do before he made this dua?", options: ["Watered the flock for two women", "Built a shelter", "Bought food"], answer: 0, why: "Quran 28:24: he watered for them, then went back to the shade." },
                    { question: "What did Musa (AS) say he was in need of?", options: ["Protection from Pharaoh", "Whatever good Allah would send down to him", "His brother"], answer: 1, why: "Quran 28:24." },
                ],
            },
            {
                slug: "yunus", title: "Yunus in the darkness", minutes: 2,
                verse: { text: "There is no deity except You; exalted are You. Indeed, I have been of the wrongdoers.", ref: "Quran 21:87" },
                body: [
                    "Yunus went off in anger. The Quran tells us he was swallowed by a great fish, and that he called out to Allah from within the darknesses.",
                    "Look at his words. He affirms that there is no god but Allah, he glorifies Him, and he admits his own wrong. He makes no excuses.",
                    "Allah answered him and saved him from his distress, and then says: \"And thus do We save the believers.\" The verse speaks to all of us.",
                ],
                refs: ["Quran 21:87", "Quran 21:88", "Quran 37:142"],
                action: "Learn this dua by heart: La ilaha illa anta, subhanaka, inni kuntu minaz-zalimin.",
                reflect: "What would an honest dua, with no excuses, sound like from me?",
                quiz: [
                    { question: "Where did Yunus (AS) call out from?", options: ["A mountain", "Within the darknesses", "A ship"], answer: 1, why: "Quran 21:87." },
                    { question: "What does Allah say after saving Yunus (AS)?", options: ["And thus do We save the believers", "And he returned to the sea", "And his people were destroyed"], answer: 0, why: "Quran 21:88. His people believed and were given enjoyment for a time (10:98)." },
                ],
            },
            {
                slug: "ibrahim-fire", title: "Ibrahim and the fire", minutes: 2,
                verse: { text: "O fire, be coolness and safety upon Abraham.", ref: "Quran 21:69" },
                body: [
                    "Ibrahim, still a young man, broke his people's idols and left the largest one standing. When they asked who did it, he told them to ask the idols, if they could speak. (21:58-63)",
                    "For a moment they saw the point. Then pride won, and they said: burn him. (21:64-68)",
                    "Fire burns because Allah lets it burn. He commanded it to be cool and safe for Ibrahim, and it was. The plan meant to destroy him became a sign. Ibn Abbas said that Ibrahim's words when he was thrown into the fire were: Allah is sufficient for us, and He is the best disposer of affairs.",
                ],
                refs: ["Quran 21:58", "Quran 21:63", "Quran 21:68", "Quran 21:69", "Bukhari 4563"],
                action: "Say Hasbunallahu wa ni'mal-wakil when something worries you today.",
                reflect: "Is there something true I have been afraid to stand by?",
                quiz: [
                    { question: "Which idol did Ibrahim (AS) leave standing?", options: ["The oldest", "The largest", "The golden one"], answer: 1, why: "Quran 21:58." },
                    { question: "What did Allah command the fire to be?", options: ["Coolness and safety", "Smoke and light", "Ash and dust"], answer: 0, why: "Quran 21:69." },
                ],
            },
            {
                slug: "cave", title: "The youths of the cave", minutes: 2,
                verse: { text: "Our Lord, grant us from Yourself mercy and prepare for us from our affair right guidance.", ref: "Quran 18:10" },
                body: [
                    "A group of young people believed in their Lord while their society worshipped others. They withdrew to a cave with no plan except this dua. (18:10, 18:13-16)",
                    "Allah made them sleep for years, and turned them to the right and to the left. When they woke, they thought it had been a day or part of a day. (18:18-19)",
                    "People argued about how many they were. The Quran does not settle it for the crowd: say, my Lord is most knowing of their number. The lesson is their faith, and that Allah's promise is true. (18:21-22)",
                ],
                refs: ["Quran 18:10", "Quran 18:13", "Quran 18:19", "Quran 18:22"],
                action: "Make this dua before one decision this week.",
                reflect: "Who are the friends who make it easier for me to believe?",
                quiz: [
                    { question: "What did the youths ask for when they entered the cave?", options: ["Food and water", "Mercy and right guidance", "Victory over their people"], answer: 1, why: "Quran 18:10." },
                    { question: "How long did they think they had slept?", options: ["A day or part of a day", "A month", "A hundred years"], answer: 0, why: "Quran 18:19." },
                ],
            },
        ],
    },
];

export interface FlatLesson extends Lesson { pathSlug: string; pathTitle: string; id: string; index: number }

export const allLessons: FlatLesson[] = learningPaths.flatMap((path) =>
    path.lessons.map((lesson, index) => ({ ...lesson, pathSlug: path.slug, pathTitle: path.title, id: `${path.slug}/${lesson.slug}`, index })),
);

export const lessonHref = (lesson: Pick<FlatLesson, "pathSlug" | "slug">) => `/learn/${lesson.pathSlug}/${lesson.slug}`;
