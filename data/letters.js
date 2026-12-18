// Letters (alphabet) practice for languages with their own script.
// Each letter: [character, sound in English letters, text to speak (optional)]
// Dots under a letter in the sound (ṭa, ḍa, ṇa) mean the tongue curls back to the roof of the mouth.
export const LETTERS = {
  te: {
    title: 'Telugu letters', tip: 'ṭa, ḍa, ṇa, ḷa with a dot: curl your tongue back. ta, da without a dot: tongue touches your teeth.',
    groups: [
      { name: 'Vowels 1', letters: [['అ', 'a'], ['ఆ', 'aa'], ['ఇ', 'i'], ['ఈ', 'ee'], ['ఉ', 'u'], ['ఊ', 'oo']] },
      { name: 'Vowels 2', letters: [['ఋ', 'ru'], ['ఎ', 'e'], ['ఏ', 'ē'], ['ఐ', 'ai'], ['ఒ', 'o'], ['ఓ', 'ō'], ['ఔ', 'au'], ['అం', 'am'], ['అః', 'aha']] },
      { name: 'క to ఙ', letters: [['క', 'ka'], ['ఖ', 'kha'], ['గ', 'ga'], ['ఘ', 'gha'], ['ఙ', 'nga']] },
      { name: 'చ to ఞ', letters: [['చ', 'cha'], ['ఛ', 'chha'], ['జ', 'ja'], ['ఝ', 'jha'], ['ఞ', 'nya']] },
      { name: 'ట to ణ', letters: [['ట', 'ṭa'], ['ఠ', 'ṭha'], ['డ', 'ḍa'], ['ఢ', 'ḍha'], ['ణ', 'ṇa']] },
      { name: 'త to న', letters: [['త', 'ta'], ['థ', 'tha'], ['ద', 'da'], ['ధ', 'dha'], ['న', 'na']] },
      { name: 'ప to మ', letters: [['ప', 'pa'], ['ఫ', 'pha'], ['బ', 'ba'], ['భ', 'bha'], ['మ', 'ma']] },
      { name: 'య to హ', letters: [['య', 'ya'], ['ర', 'ra'], ['ల', 'la'], ['వ', 'va'], ['శ', 'sha'], ['ష', 'ṣha'], ['స', 'sa'], ['హ', 'ha'], ['ళ', 'ḷa'], ['క్ష', 'ksha'], ['ఱ', 'ṟa']] },
    ],
  },
  hi: {
    title: 'Hindi letters (Devanagari)', tip: 'ṭa, ḍa, ṇa with a dot: curl your tongue back. ta, da without a dot: tongue touches your teeth.',
    groups: [
      { name: 'Vowels 1', letters: [['अ', 'a'], ['आ', 'aa'], ['इ', 'i'], ['ई', 'ee'], ['उ', 'u'], ['ऊ', 'oo']] },
      { name: 'Vowels 2', letters: [['ऋ', 'ri'], ['ए', 'e'], ['ऐ', 'ai'], ['ओ', 'o'], ['औ', 'au'], ['अं', 'am'], ['अः', 'aha']] },
      { name: 'क to ङ', letters: [['क', 'ka'], ['ख', 'kha'], ['ग', 'ga'], ['घ', 'gha'], ['ङ', 'nga']] },
      { name: 'च to ञ', letters: [['च', 'cha'], ['छ', 'chha'], ['ज', 'ja'], ['झ', 'jha'], ['ञ', 'nya']] },
      { name: 'ट to ण', letters: [['ट', 'ṭa'], ['ठ', 'ṭha'], ['ड', 'ḍa'], ['ढ', 'ḍha'], ['ण', 'ṇa']] },
      { name: 'त to न', letters: [['त', 'ta'], ['थ', 'tha'], ['द', 'da'], ['ध', 'dha'], ['न', 'na']] },
      { name: 'प to म', letters: [['प', 'pa'], ['फ', 'pha'], ['ब', 'ba'], ['भ', 'bha'], ['म', 'ma']] },
      { name: 'य to ह', letters: [['य', 'ya'], ['र', 'ra'], ['ल', 'la'], ['व', 'va'], ['श', 'sha'], ['ष', 'ṣha'], ['स', 'sa'], ['ह', 'ha']] },
    ],
  },
  ja: {
    title: 'Hiragana', tip: 'Hiragana is the first Japanese alphabet children learn. Each letter is one sound.',
    groups: [
      { name: 'あ row', letters: [['あ', 'a'], ['い', 'i'], ['う', 'u'], ['え', 'e'], ['お', 'o']] },
      { name: 'か row', letters: [['か', 'ka'], ['き', 'ki'], ['く', 'ku'], ['け', 'ke'], ['こ', 'ko']] },
      { name: 'さ row', letters: [['さ', 'sa'], ['し', 'shi'], ['す', 'su'], ['せ', 'se'], ['そ', 'so']] },
      { name: 'た row', letters: [['た', 'ta'], ['ち', 'chi'], ['つ', 'tsu'], ['て', 'te'], ['と', 'to']] },
      { name: 'な row', letters: [['な', 'na'], ['に', 'ni'], ['ぬ', 'nu'], ['ね', 'ne'], ['の', 'no']] },
      { name: 'は row', letters: [['は', 'ha'], ['ひ', 'hi'], ['ふ', 'fu'], ['へ', 'he'], ['ほ', 'ho']] },
      { name: 'ま row', letters: [['ま', 'ma'], ['み', 'mi'], ['む', 'mu'], ['め', 'me'], ['も', 'mo']] },
      { name: 'や and ら rows', letters: [['や', 'ya'], ['ゆ', 'yu'], ['よ', 'yo'], ['ら', 'ra'], ['り', 'ri'], ['る', 'ru'], ['れ', 're'], ['ろ', 'ro']] },
      { name: 'わ, を, ん', letters: [['わ', 'wa'], ['を', 'wo'], ['ん', 'n']] },
    ],
  },
  ko: {
    title: 'Hangul', tip: 'Each Korean letter is shown with ㅏ (a) or ㅇ (silent) so you can hear it as a syllable.',
    groups: [
      { name: 'Vowels 1', letters: [['ㅏ', 'a', '아'], ['ㅑ', 'ya', '야'], ['ㅓ', 'eo', '어'], ['ㅕ', 'yeo', '여'], ['ㅗ', 'o', '오']] },
      { name: 'Vowels 2', letters: [['ㅛ', 'yo', '요'], ['ㅜ', 'u', '우'], ['ㅠ', 'yu', '유'], ['ㅡ', 'eu', '으'], ['ㅣ', 'i', '이']] },
      { name: 'Consonants 1', letters: [['ㄱ', 'g', '가'], ['ㄴ', 'n', '나'], ['ㄷ', 'd', '다'], ['ㄹ', 'r / l', '라'], ['ㅁ', 'm', '마']] },
      { name: 'Consonants 2', letters: [['ㅂ', 'b', '바'], ['ㅅ', 's', '사'], ['ㅇ', 'silent / ng', '아'], ['ㅈ', 'j', '자'], ['ㅊ', 'ch', '차']] },
      { name: 'Consonants 3', letters: [['ㅋ', 'k', '카'], ['ㅌ', 't', '타'], ['ㅍ', 'p', '파'], ['ㅎ', 'h', '하']] },
    ],
  },
};
