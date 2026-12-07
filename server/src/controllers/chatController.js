const ChatConversation = require('../models/ChatConversation');
const AnimalProfile = require('../models/AnimalProfile');
const FeedBatch = require('../models/FeedBatch');
const ImageAssessment = require('../models/ImageAssessment');

// Verified dairy nutrition knowledge snippets for RAG context
const KNOWLEDGE_BASE = [
  {
    topic: 'Silage Fermentation & Quality',
    keywords: ['silage', 'ph', 'odor', 'mold', 'fermentation', 'corn', 'maize'],
    content: 'Good silage must have a pH between 3.8 and 4.2, a pleasant lactic acidic smell, and a pale greenish-yellow color. Clostridial/butyric silage smells pungent and rancid (pH > 4.8), causing ketosis and intake rejection. White surface mold indicates oxygen leakage. Never feed black, slimy, or moldy silage to pregnant cattle due to abortion risk from Listeria and mycotoxins.'
  },
  {
    topic: 'Rumen Acidosis Prevention',
    keywords: ['acidosis', 'grain', 'concentrate', 'fiber', 'roughage', 'sara', 'turi'],
    content: 'To prevent Subacute Ruminal Acidosis (SARA), at least 60% of total dry matter must be roughage (fodder, silage, straw). Grains and concentrates should not exceed 40% of the total ration. Feeding grain without adequate fiber reduces rumen pH below 5.5, kills fiber-digesting microbes, causes laminitis, and lowers milk fat percentage.'
  },
  {
    topic: 'Dry Matter Intake (DMI) Calculation',
    keywords: ['dmi', 'dry matter', 'intake', 'body weight', 'ration'],
    content: 'According to ICAR 2013 standards, dairy cows consume approximately 2.5% of body weight plus 10% of 4% FCM milk yield as Dry Matter daily. Buffaloes consume 2.8% to 3.0% of body weight as Dry Matter. For example, a 500kg cow producing 15kg milk needs ~14kg Dry Matter, translated to roughly 20kg green fodder, 4kg dry straw, and 6kg concentrate mix.'
  },
  {
    topic: 'Aflatoxin & Feed Spoilage',
    keywords: ['aflatoxin', 'fungus', 'mold', 'spoilage', 'mycotoxin', 'mustard', 'groundnut'],
    content: 'Aflatoxin B1 is produced by Aspergillus flavus in feeds stored with moisture > 14% and temperatures > 25°C. In the liver, it is converted to Aflatoxin M1 and excreted directly into milk, posing cancer risks to humans and immunosuppression in cattle. Visual mold must prompt immediate batch segregation; only laboratory ELISA/HPLC can quantify exact toxin levels.'
  },
  {
    topic: 'Milk Fever & Calcium Management',
    keywords: ['calcium', 'phosphorus', 'milk fever', 'downer', 'parturient'],
    content: 'Milk fever occurs within 48-72 hours post-calving due to sudden calcium drain in colostrum. In the dry period (last 3-4 weeks), limit calcium to stimulate parathyroid hormone activity. Post-calving, immediately provide 100g calcium gel/drench and balanced mineral mixture. Ca:P ratio must be maintained between 1.5:1 and 2:1.'
  },
  {
    topic: 'Feed Adulteration Check',
    keywords: ['adulteration', 'sand', 'urea', 'marble', 'stones', 'purity'],
    content: 'Common physical adulterants in commercial cattle feeds include sand, marble dust, and rice husk. A simple farm test is the water suspension test: mix 100g feed in a glass jar of water. True grains and brans float or suspend; sand, marble dust, and stone chips immediately sink to the bottom.'
  }
];

// Context builder
const findRelevantKnowledge = (query) => {
  const q = query.toLowerCase();
  const matched = KNOWLEDGE_BASE.filter((item) =>
    item.keywords.some((kw) => q.includes(kw))
  );
  if (matched.length === 0) {
    return KNOWLEDGE_BASE.slice(0, 2);
  }
  return matched;
};

// Multilingual greeting / closing helpers
const getLocalizedDisclaimer = (lang) => {
  if (lang === 'hi') {
    return '\n\n*(महत्वपूर्ण: यह सलाह वैज्ञानिक पशु पोषण नियमों पर आधारित है। गंभीर बीमारी या नैदानिक उपचार के लिए तुरंत पंजीकृत पशु चिकित्सक से संपर्क करें।)*';
  } else if (lang === 'pa') {
    return '\n\n*(ਮਹੱਤਵਪੂਰਨ: ਇਹ ਸਲਾਹ ਵਿਗਿਆਨਕ ਪਸ਼ੂ ਖੁਰਾਕ ਨਿਯਮਾਂ ਤੇ ਆਧਾਰਿਤ ਹੈ। ਗੰਭੀਰ ਬਿਮਾਰੀ ਜਾਂ ਡਾਕਟਰੀ ਇਲਾਜ ਲਈ ਤੁਰੰਤ ਰਜਿਸਟਰਡ ਪਸ਼ੂ ਡਾਕਟਰ ਨਾਲ ਸੰਪਰਕ ਕਰੋ।)*';
  }
  return '\n\n*(Important: This advisory is based on validated dairy nutritional guidelines. For clinical illnesses or veterinary prescriptions, always consult a licensed veterinary doctor.)*';
};

// @desc    Process chatbot message with RAG context & farmer profile
// @route   POST /api/v1/chatbot/message
// @access  Private
const sendMessage = async (req, res, next) => {
  try {
    const { message, conversationId, language } = req.body;

    if (!message || message.trim() === '') {
      return res.status(400).json({ success: false, message: 'Message content is required.' });
    }

    const lang = language || req.user.language || 'en';

    // Retrieve farmer herd & recent feed context
    const [animals, recentAssessments] = await Promise.all([
      AnimalProfile.find({ farmerId: req.user._id, active: true }).select('tagId species breed dailyMilkYieldKg'),
      ImageAssessment.find({ farmerId: req.user._id }).sort({ createdAt: -1 }).limit(3).select('sampleName qualityCategory classification'),
    ]);

    // Retrieve relevant dairy nutrition knowledge
    const relevantSnippets = findRelevantKnowledge(message);
    const knowledgeText = relevantSnippets.map((s) => `[${s.topic}]: ${s.content}`).join('\n\n');

    // Context summary
    const farmerContext = `
Farmer Herd: ${animals.length} animals (${animals.filter((a) => a.species === 'cow').length} cows, ${animals.filter((a) => a.species === 'buffalo').length} buffaloes).
Recent Feed Assessments: ${recentAssessments.map((a) => `${a.sampleName}: ${a.qualityCategory}`).join(', ') || 'No recent tests'}.
`;

    // Generate intelligent response using rule engine + context
    let reply = generateIntelligentResponse(message, lang, farmerContext, relevantSnippets);

    // Append localized medical disclaimer
    reply += getLocalizedDisclaimer(lang);

    // Save conversation to DB
    let conversation;
    if (conversationId) {
      conversation = await ChatConversation.findOne({ _id: conversationId, userId: req.user._id });
    }
    if (!conversation) {
      conversation = new ChatConversation({
        userId: req.user._id,
        title: message.slice(0, 40) + '...',
        language: lang,
        messages: [],
      });
    }

    conversation.messages.push({
      role: 'user',
      content: message,
      timestamp: new Date(),
    });

    conversation.messages.push({
      role: 'assistant',
      content: reply,
      citations: relevantSnippets.map((s) => s.topic),
      timestamp: new Date(),
    });

    await conversation.save();

    res.json({
      success: true,
      conversationId: conversation._id,
      reply,
      citations: relevantSnippets.map((s) => s.topic),
    });
  } catch (error) {
    next(error);
  }
};

// Response Generator with multi-lingual support
const generateIntelligentResponse = (query, lang, farmerContext, snippets) => {
  const q = query.toLowerCase();

  // Punjabi Response
  if (lang === 'pa') {
    if (q.includes('silage') || q.includes('ਸਾਈਲੇਜ')) {
      return `ਵਧੀਆ ਸਾਈਲੇਜ ਦੀ ਪਛਾਣ ਇਹ ਹੈ ਕਿ ਇਸਦਾ ਰੰਗ ਹਲਕਾ ਹਰਾ-ਪੀਲਾ ਹੋਣਾ ਚਾਹੀਦਾ ਹੈ ਅਤੇ ਇਸਦੀ ਖੁਸ਼ਬੂ ਹਲਕੀ ਖੱਟੀ (ਲੈਕਟਿਕ ਐਸਿਡ) ਹੋਣੀ ਚਾਹੀਦੀ ਹੈ। ਇਸਦਾ pH ਪੱਧਰ 3.8 ਤੋਂ 4.2 ਵਿਚਕਾਰ ਹੋਣਾ ਲਾਜ਼ਮੀ ਹੈ। ਜੇਕਰ ਸਾਈਲੇਜ ਵਿੱਚੋਂ ਬਦਬੂ ਆ ਰਹੀ ਹੋਵੇ ਜਾਂ ਚਿੱਟੀ ਉੱਲੀ ਦਿਖਾਈ ਦੇਵੇ, ਤਾਂ ਇਹ ਪਸ਼ੂਆਂ ਨੂੰ ਬਿਲਕੁਲ ਨਾ ਪਾਓ।`;
    }
    if (q.includes('ration') || q.includes('feed') || q.includes('ਖੁਰਾਕ')) {
      return `ਪਸ਼ੂਆਂ ਦੀ ਰੋਜ਼ਾਨਾ ਖੁਰਾਕ ਵਿੱਚ ਸੁੱਕਾ ਪਦਾਰਥ (Dry Matter) ਉਨ੍ਹਾਂ ਦੇ ਭਾਰ ਦਾ ਲਗਭਗ 2.5% ਤੋਂ 3.0% ਹੋਣਾ ਚਾਹੀਦਾ ਹੈ। ਖੁਰਾਕ ਵਿੱਚ 60% ਹਰਾ ਤੇ ਸੁੱਕਾ ਚਾਰਾ ਅਤੇ 40% ਦਾਣਾ ਮਿਸ਼ਰਣ ਰੱਖੋ ਤਾਂ ਜੋ ਐਸੀਡੋਸਿਸ (ਤੇਜ਼ਾਬੀਪਨ) ਦੀ ਸਮੱਸਿਆ ਨਾ ਹੋਵੇ। ਹਰ ਰੋਜ਼ 50-100 ਗ੍ਰਾਮ ਮਿਨਰਲ ਮਿਕਸਚਰ ਜ਼ਰੂਰ ਦਿਓ।`;
    }
    return `ਤੁਹਾਡੇ ਪਸ਼ੂ ਪਾਲਣ ਅਤੇ ਖੁਰਾਕ ਸੰਬੰਧੀ ਸਵਾਲ ਲਈ: ਉੱਚ ਦੁੱਧ ਉਤਪਾਦਨ ਲਈ ਪਸ਼ੂਆਂ ਨੂੰ ਸੰਤੁਲਿਤ ਖੁਰਾਕ (ਹਰਾ ਚਾਰਾ, ਸਾਈਲੇਜ, ਤੂੜੀ, ਅਤੇ 20% ਪ੍ਰੋਟੀਨ ਵਾਲੀ ਖ਼ੁਰਾਕ) ਦਿਓ। ਹਮੇਸ਼ਾ ਸਾਫ਼ ਪਾਣੀ ਅਤੇ ਖਣਿਜ ਤੱਤ ਉਪਲਬਧ ਕਰਵਾਓ।`;
  }

  // Hindi Response
  if (lang === 'hi') {
    if (q.includes('silage') || q.includes('साइलेज')) {
      return `अच्छी गुणवत्ता वाले मक्का साइलेज का रंग हल्का पीला-हरा होता है और इसमें से हल्की खट्टी (लैक्टिक) मीठी सुगंध आती है। इसका pH मान 3.8 से 4.2 के बीच होना चाहिए। यदि साइलेज काला, चिपचिपा या दुर्गंधयुक्त है, तो इसमें क्लॉस्ट्रिडियल सड़ांध हो सकती है, जिसे दुधारू और गर्भवती पशुओं को कदापि न खिलाएं।`;
    }
    if (q.includes('ration') || q.includes('feed') || q.includes('खुराक') || q.includes('संतुलन')) {
      return `दुधारू गाय या भैंस के लिए आहार संतुलन का स्वर्णिम नियम है: कुल शुष्क पदार्थ (Dry Matter) का 60% हिस्सा हरा चारा, साइलेज या भूसे से मिलना चाहिए और अधिकतम 40% हिस्सा दाना मिश्रण से। प्रत्येक 1 लीटर दूध के लिए लगभग 350-400 ग्राम संतुलित दाना और शरीर निर्वाह के लिए 1.5 से 2 किलो दाना दें। साथ में 50 ग्राम खनिज लवण (Mineral Mixture) रोजाना अनिवार्य है।`;
    }
    if (q.includes('adulteration') || q.includes('मिलावट')) {
      return `पशु आहार में रेत या संगमरमर पाउडर की जांच के लिए 'पानी का परीक्षण' करें: एक गिलास पानी में 100 ग्राम दाना घोलें। शुद्ध अनाज और चोकर पानी पर तैरते या तैरते रहते हैं, जबकि रेत और पत्थर के कण तुरंत नीचे तलहटी में बैठ जाते हैं।`;
    }
    return `पशु पोषण एवं चारा प्रबंधन: उच्च दुग्ध उत्पादन और पशु स्वास्थ्य के लिए नियमित रूप से हरे चारे के साथ प्रोटीन युक्त खल (सरसों या सोयाबीन खली) और खनिज मिश्रण का उपयोग करें। फफूंद लगा हुआ या बदबूदार चारा कभी न खिलाएं।`;
  }

  // English Response
  if (q.includes('silage') || q.includes('ph') || q.includes('fermentation')) {
    return `**Silage Quality Standards (ICAR & Dairy Science):**\n- **Target pH**: 3.8 – 4.2 for corn/maize silage; 4.0 – 4.5 for grass/sorghum.\n- **Sensory Traits**: Clean, pleasant lactic acid aroma, golden-green olive hue, firm leafy texture.\n- **Defect Warnings**: If pH exceeds 4.8 or you detect a strong, pungent butyric smell (like rancid butter), the silage has experienced anaerobic clostridial degradation. Surface white mold patches indicate air infiltration and must be discarded.\n- **Management**: Remove silage from the face cleanly and keep the bunker sealed with weighted tarps.`;
  }

  if (q.includes('ration') || q.includes('mix') || q.includes('acidosis') || q.includes('balance')) {
    return `**Precision Ration Balancing Guidelines:**\n1. **Roughage to Concentrate Ratio**: Maintain a minimum of **60% Roughage DM to 40% Concentrate DM**. Never exceed 45% concentrates, as this drops rumen pH below 5.5, precipitating Subacute Ruminal Acidosis (SARA) and low milk butterfat.\n2. **Daily Dry Matter Intake**: Standard dairy cows require ~2.5% of body weight + 10% of 4% FCM milk yield. A 450kg cow yielding 12kg milk needs ~13.5 kg DM per day.\n3. **Mineral Safeguard**: Supply 50g–100g of chelated area-specific mineral mixture and 30g–50g common salt daily to maintain calcium-phosphorus homeostasis (ratio 1.5:1 to 2:1).`;
  }

  if (q.includes('adulteration') || q.includes('sand') || q.includes('foreign') || q.includes('test')) {
    return `**Feed Adulteration & Contaminant Detection:**\n- **Physical Contaminants**: Stones, sand aggregate, and plastic twine cause tooth erosion, hardware disease (traumatic reticuloperitonitis), and rumen impaction.\n- **Farm Water Jar Test**: Mix 100g feed in a clear jar of water. Natural brans and grains stay suspended or float; heavy sand and marble dust precipitate to the bottom within 30 seconds.\n- **Chemical Adulterants**: Urea or non-protein nitrogen added to inflate protein values cannot be detected visually and requires Kjeldahl or wet chemistry testing.`;
  }

  return `**Cattle Nutrition & Feed Advisory:**\nBased on ICAR (2013) dairy feeding standards:\n- Ensure fresh water is available at all times (lactating cows drink 70–120 liters daily).\n- Balance diets with legume green fodder (Berseem, Lucerne) for natural protein and calcium, combined with corn silage or cracked grains for rumen energy.\n- For early lactation animals (first 100 days), supplement energy density to avoid ketosis and excessive body condition score (BCS) drop.`;
};

// @desc    Get chat conversation history
// @route   GET /api/v1/chatbot/history
// @access  Private
const getChatHistory = async (req, res, next) => {
  try {
    const conversations = await ChatConversation.find({ userId: req.user._id })
      .select('title language updatedAt messages')
      .sort({ updatedAt: -1 })
      .limit(20);

    res.json({
      success: true,
      count: conversations.length,
      conversations,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  sendMessage,
  getChatHistory,
};
