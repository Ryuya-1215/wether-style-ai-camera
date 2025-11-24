import React, { useState, useEffect } from 'react';
import {
  Shirt,
  CloudSun,
  User,
  Plus,
  Home,
  Sparkles,
  ShoppingBag,
  MapPin,
  Camera,
  X,
  Check,
  Loader,
  Scan,
  Image as ImageIcon,
} from 'lucide-react';

// --- モックデータと定数 ---

const BONE_TYPES = ['ストレート', 'ウェーブ', 'ナチュラル'];
const PERSONAL_COLORS = ['イエベ春', 'ブルベ夏', 'イエベ秋', 'ブルベ冬'];
const STYLES = ['きれいめ', 'カジュアル', 'モード', 'フェミニン', 'トラッド'];
const TPO_LIST = [
  { id: 'office', label: 'オフィス', icon: '💼', formal: true },
  { id: 'date', label: 'デート', icon: '❤️', formal: false },
  { id: 'cafe', label: 'カフェ', icon: '☕', formal: false },
  { id: 'active', label: 'アウトドア', icon: '⛺', formal: false },
  { id: 'party', label: 'パーティー', icon: '🥂', formal: true },
];

// 初期のクローゼットデータ
const INITIAL_CLOSET = [
  {
    id: 1,
    name: 'シフォンブラウス',
    category: 'tops',
    warmth: 2,
    style: 'フェミニン',
    color: '白',
    bone: 'ウェーブ',
    icon: 'shirt',
  },
  {
    id: 2,
    name: 'Vネックニット',
    category: 'tops',
    warmth: 4,
    style: 'きれいめ',
    color: 'ネイビー',
    bone: 'ストレート',
    icon: 'shirt',
  },
  {
    id: 3,
    name: 'オーバーサイズT',
    category: 'tops',
    warmth: 1,
    style: 'カジュアル',
    color: '黒',
    bone: 'ナチュラル',
    icon: 'shirt',
  },
  {
    id: 4,
    name: 'テーパードパンツ',
    category: 'bottoms',
    warmth: 3,
    style: 'きれいめ',
    color: 'ベージュ',
    bone: 'ストレート',
    icon: 'pants',
  },
  {
    id: 5,
    name: 'ロングフレアスカート',
    category: 'bottoms',
    warmth: 2,
    style: 'フェミニン',
    color: 'ラベンダー',
    bone: 'ウェーブ',
    icon: 'skirt',
  },
  {
    id: 6,
    name: 'デニムパンツ',
    category: 'bottoms',
    warmth: 3,
    style: 'カジュアル',
    color: 'ブルー',
    bone: 'ナチュラル',
    icon: 'pants',
  },
  {
    id: 7,
    name: 'トレンチコート',
    category: 'outer',
    warmth: 5,
    style: 'トラッド',
    color: 'ベージュ',
    bone: 'ストレート',
    icon: 'coat',
  },
];

// --- AI画像解析シミュレーター ---
const AI_MOCK_RESULTS = [
  {
    name: 'リネンシャツ',
    category: 'tops',
    warmth: 1,
    style: 'カジュアル',
    color: '青',
    bone: 'ナチュラル',
  },
  {
    name: 'ウールコート',
    category: 'outer',
    warmth: 5,
    style: 'きれいめ',
    color: '黒',
    bone: 'ストレート',
  },
  {
    name: '花柄ワンピース',
    category: 'tops',
    warmth: 2,
    style: 'フェミニン',
    color: 'ピンク',
    bone: 'ウェーブ',
  },
  {
    name: 'ワイドスラックス',
    category: 'bottoms',
    warmth: 3,
    style: 'モード',
    color: 'グレー',
    bone: 'ナチュラル',
  },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('home');

  const [weather, setWeather] = useState({
    temp: 22,
    humidity: 50,
    condition: '晴れ',
    season: '春',
  });
  const [selectedTPO, setSelectedTPO] = useState('office');

  const [profile, setProfile] = useState({
    boneType: 'ウェーブ',
    personalColor: 'ブルベ夏',
    favoriteStyle: 'きれいめ',
  });

  const [closet, setCloset] = useState(INITIAL_CLOSET);
  const [recommendation, setRecommendation] = useState(null);

  // カメラ・画像処理用State
  const [cameraMode, setCameraMode] = useState('closed'); // closed, analyzing, result
  const [analyzedItem, setAnalyzedItem] = useState(null);
  const [capturedImage, setCapturedImage] = useState(null); // 撮影した画像データを保持

  const generateOutfit = () => {
    let requiredWarmth = [];
    if (weather.temp >= 28) requiredWarmth = [1];
    else if (weather.temp >= 23) requiredWarmth = [1, 2];
    else if (weather.temp >= 18) requiredWarmth = [2, 3];
    else if (weather.temp >= 12) requiredWarmth = [3, 4];
    else requiredWarmth = [4, 5];

    if (weather.humidity >= 65 && weather.temp > 20) {
      requiredWarmth = requiredWarmth.map((w) => Math.max(1, w - 1));
    }

    const tops = closet.filter(
      (i) => i.category === 'tops' && requiredWarmth.includes(i.warmth)
    );
    const bottoms = closet.filter(
      (i) => i.category === 'bottoms' && requiredWarmth.includes(i.warmth)
    );
    const outers = closet.filter(
      (i) => i.category === 'outer' && requiredWarmth.includes(i.warmth)
    );

    const scoreItem = (item) => {
      let score = 0;
      if (item.bone === profile.boneType) score += 3;
      if (item.style === profile.favoriteStyle) score += 2;
      if (
        selectedTPO === 'office' &&
        ['きれいめ', 'トラッド'].includes(item.style)
      )
        score += 3;
      if (selectedTPO === 'active' && ['カジュアル'].includes(item.style))
        score += 3;
      if (
        selectedTPO === 'date' &&
        ['フェミニン', 'きれいめ'].includes(item.style)
      )
        score += 3;
      return score;
    };

    const bestTop =
      tops.sort((a, b) => scoreItem(b) - scoreItem(a))[0] || tops[0];
    const bestBottom =
      bottoms.sort((a, b) => scoreItem(b) - scoreItem(a))[0] || bottoms[0];
    const bestOuter =
      weather.temp < 18
        ? outers.sort((a, b) => scoreItem(b) - scoreItem(a))[0] || outers[0]
        : null;

    let advice = '';
    if (weather.condition === '雨')
      advice += '雨予報なので、裾が汚れにくい服や動きやすさを重視。';
    if (weather.condition === '雪') advice += '雪対策でしっかりと防寒を。';
    if (weather.season === '夏' && weather.temp > 25)
      advice += '夏の日差しに映える爽やかな組み合わせです。';
    if (selectedTPO === 'office')
      advice += ' オフィスで浮かない、きちんと感のあるスタイル。';
    if (selectedTPO === 'date')
      advice += ` ${profile.boneType}タイプの強みを活かしたシルエットで好印象に。`;

    const suggestions = [
      'シルバーアクセサリー',
      'スカーフ',
      '革のバッグ',
      'スニーカー',
    ];
    const randomSuggestion =
      suggestions[Math.floor(Math.random() * suggestions.length)];

    if (bestTop && bestBottom) {
      setRecommendation({
        top: bestTop,
        bottom: bestBottom,
        outer: bestOuter,
        advice: advice,
        suggestion: randomSuggestion,
      });
      setActiveTab('result');
    } else {
      alert('条件に合う服がありませんでした。');
    }
  };

  // --- 実際のカメラ起動と画像処理 ---
  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      // ファイルを読み込んでプレビュー表示できるようにする
      const reader = new FileReader();
      reader.onloadend = () => {
        setCapturedImage(reader.result);
        startAIAnalysis(); // 読み込み終わったら解析開始
      };
      reader.readAsDataURL(file);
    }
  };

  const startAIAnalysis = () => {
    setCameraMode('analyzing');
    // AI解析のシミュレーション (2秒待機)
    setTimeout(() => {
      const mockResult =
        AI_MOCK_RESULTS[Math.floor(Math.random() * AI_MOCK_RESULTS.length)];
      setAnalyzedItem(mockResult);
      setCameraMode('result');
    }, 2000);
  };

  const saveAnalyzedItem = () => {
    if (!analyzedItem) return;
    const newItem = {
      id: closet.length + 1,
      ...analyzedItem,
      // 実際に撮った画像がある場合はそれを使う（なければアイコン）
      image: capturedImage,
      icon:
        analyzedItem.category === 'tops'
          ? 'shirt'
          : analyzedItem.category === 'outer'
          ? 'coat'
          : 'pants',
    };
    setCloset([...closet, newItem]);
    setCameraMode('closed');
    setAnalyzedItem(null);
    setCapturedImage(null);
  };

  const TabBar = () => (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex justify-around py-3 pb-6 z-40">
      <button
        onClick={() => setActiveTab('home')}
        className={`flex flex-col items-center ${
          activeTab === 'home' ? 'text-pink-500' : 'text-gray-400'
        }`}
      >
        <Home size={24} />
        <span className="text-[10px] mt-1 font-bold">ホーム</span>
      </button>
      <button
        onClick={() => setActiveTab('closet')}
        className={`flex flex-col items-center ${
          activeTab === 'closet' ? 'text-pink-500' : 'text-gray-400'
        }`}
      >
        <ShoppingBag size={24} />
        <span className="text-[10px] mt-1 font-bold">クローゼット</span>
      </button>
      <button
        onClick={() => setActiveTab('profile')}
        className={`flex flex-col items-center ${
          activeTab === 'profile' ? 'text-pink-500' : 'text-gray-400'
        }`}
      >
        <User size={24} />
        <span className="text-[10px] mt-1 font-bold">設定</span>
      </button>
    </div>
  );

  const HomeScreen = () => (
    <div className="p-5 pb-24 space-y-6 bg-pink-50 min-h-screen">
      <header className="flex justify-between items-center mb-2">
        <h1 className="text-2xl font-bold text-gray-800">Weather & Style AI</h1>
        <div className="bg-white p-2 rounded-full shadow-sm">
          <Sparkles className="text-yellow-400" size={20} />
        </div>
      </header>
      <div className="bg-white p-6 rounded-3xl shadow-sm space-y-6 animate-fade-in">
        <h2 className="font-bold text-gray-700 flex items-center gap-2">
          <CloudSun size={20} className="text-orange-400" /> 今日の環境入力
        </h2>
        <div>
          <label className="text-xs font-bold text-gray-400 mb-2 block">
            季節
          </label>
          <div className="grid grid-cols-4 gap-2">
            {['春', '夏', '秋', '冬'].map((s) => (
              <button
                key={s}
                onClick={() => setWeather({ ...weather, season: s })}
                className={`py-2 rounded-xl text-sm font-bold transition-all border ${
                  weather.season === s
                    ? 'bg-pink-500 border-pink-500 text-white shadow-md transform scale-105'
                    : 'bg-white border-gray-100 text-gray-500 hover:bg-gray-50'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="text-xs font-bold text-gray-400 mb-2 block">
            天気
          </label>
          <div className="grid grid-cols-4 gap-2">
            {[
              { label: '晴れ', icon: '☀️' },
              { label: '曇り', icon: '☁️' },
              { label: '雨', icon: '☔' },
              { label: '雪', icon: '❄️' },
            ].map((w) => (
              <button
                key={w.label}
                onClick={() => setWeather({ ...weather, condition: w.label })}
                className={`py-2 rounded-xl flex flex-col items-center justify-center transition-all border ${
                  weather.condition === w.label
                    ? 'bg-blue-500 border-blue-500 text-white shadow-md transform scale-105'
                    : 'bg-white border-gray-100 text-gray-500 hover:bg-gray-50'
                }`}
              >
                <span className="text-lg">{w.icon}</span>
                <span className="text-[10px] font-bold mt-1">{w.label}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-3">
          <div className="flex justify-between items-end">
            <label className="text-xs font-bold text-gray-400">気温</label>
            <span className="font-bold text-pink-600 text-2xl">
              {weather.temp}℃
            </span>
          </div>
          <input
            type="range"
            min="-10"
            max="45"
            value={weather.temp}
            onChange={(e) =>
              setWeather({ ...weather, temp: parseInt(e.target.value) })
            }
            className="w-full h-2 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-pink-500"
          />
        </div>
        <div className="space-y-3">
          <div className="flex justify-between items-end">
            <label className="text-xs font-bold text-gray-400">湿度</label>
            <span className="font-bold text-blue-500 text-2xl">
              {weather.humidity}%
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={weather.humidity}
            onChange={(e) =>
              setWeather({ ...weather, humidity: parseInt(e.target.value) })
            }
            className="w-full h-2 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-blue-500"
          />
        </div>
      </div>
      <div className="bg-white p-6 rounded-3xl shadow-sm space-y-4">
        <h2 className="font-bold text-gray-700 flex items-center gap-2">
          <MapPin size={20} className="text-green-500" /> 今日の予定 (TPO)
        </h2>
        <div className="grid grid-cols-3 gap-3">
          {TPO_LIST.map((item) => (
            <button
              key={item.id}
              onClick={() => setSelectedTPO(item.id)}
              className={`p-3 rounded-2xl flex flex-col items-center justify-center transition-all border ${
                selectedTPO === item.id
                  ? 'bg-pink-50 border-pink-500 text-pink-700 shadow-sm'
                  : 'bg-white border-gray-100 text-gray-400'
              }`}
            >
              <span className="text-2xl mb-1">{item.icon}</span>
              <span className="text-xs font-bold">{item.label}</span>
            </button>
          ))}
        </div>
      </div>
      <button
        onClick={generateOutfit}
        className="w-full bg-black text-white py-4 rounded-2xl font-bold text-lg shadow-xl transform active:scale-95 transition-transform flex items-center justify-center gap-2"
      >
        <Sparkles size={20} className="text-yellow-400" />
        コーデを提案する
      </button>
    </div>
  );

  const ResultScreen = () => (
    <div className="p-5 pb-24 min-h-screen bg-gray-50 animate-fade-in">
      <button
        onClick={() => setActiveTab('home')}
        className="mb-4 flex items-center text-gray-500 text-sm font-bold"
      >
        <X size={16} className="mr-1" /> 条件を変更する
      </button>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-1">
          今日のベストコーデ
        </h2>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <span className="bg-white px-2 py-1 rounded-md shadow-sm">
            {weather.condition} {weather.temp}℃
          </span>
          <span className="bg-white px-2 py-1 rounded-md shadow-sm">
            {TPO_LIST.find((t) => t.id === selectedTPO).label}
          </span>
        </div>
      </div>
      {recommendation ? (
        <div className="space-y-6">
          <div className="bg-white rounded-[2rem] shadow-xl overflow-hidden border border-gray-100">
            <div className="bg-gradient-to-br from-pink-50 to-purple-50 p-8 text-center relative">
              <div className="absolute top-4 right-4 bg-white/80 backdrop-blur px-3 py-1 rounded-full text-[10px] font-bold text-pink-600 border border-pink-100">
                AI MATCH: 98%
              </div>
              <div className="flex justify-center items-center gap-6 mt-4">
                <div className="flex flex-col items-center gap-2">
                  <div className="bg-white w-28 h-28 rounded-2xl shadow-sm flex items-center justify-center text-pink-300 overflow-hidden">
                    {recommendation.top.image ? (
                      <img
                        src={recommendation.top.image}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Shirt size={48} />
                    )}
                  </div>
                  <span className="text-xs text-gray-800 font-bold">
                    {recommendation.top.name}
                  </span>
                </div>
                <span className="text-gray-300 font-light text-2xl">+</span>
                <div className="flex flex-col items-center gap-2">
                  <div className="bg-white w-28 h-28 rounded-2xl shadow-sm flex items-center justify-center text-blue-300 overflow-hidden">
                    {recommendation.bottom.image ? (
                      <img
                        src={recommendation.bottom.image}
                        className="w-full h-full object-cover"
                      />
                    ) : recommendation.bottom.category === 'bottoms' ? (
                      <span className="text-5xl">👖</span>
                    ) : (
                      <span className="text-5xl">👗</span>
                    )}
                  </div>
                  <span className="text-xs text-gray-800 font-bold">
                    {recommendation.bottom.name}
                  </span>
                </div>
              </div>
              {recommendation.outer && (
                <div className="mt-6 bg-white/80 backdrop-blur p-3 rounded-xl inline-flex items-center gap-3 shadow-sm border border-white">
                  <span className="text-xl">🧥</span>
                  <div className="text-left">
                    <span className="text-[10px] text-gray-400 block font-bold">
                      OUTER
                    </span>
                    <span className="text-sm text-gray-700 font-bold">
                      {recommendation.outer.name}
                    </span>
                  </div>
                </div>
              )}
            </div>
            <div className="p-6">
              <h3 className="font-bold text-gray-800 mb-2 flex items-center gap-2 text-sm">
                <User size={16} className="text-purple-500" />{' '}
                スタイリストのアドバイス
              </h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                {recommendation.advice}
              </p>
            </div>
          </div>
          <div className="bg-indigo-900 text-white p-6 rounded-[2rem] relative overflow-hidden shadow-lg">
            <Sparkles
              className="absolute top-4 right-4 text-yellow-400 opacity-50"
              size={40}
            />
            <h3 className="font-bold mb-2 flex items-center gap-2 text-sm text-indigo-200">
              <ShoppingBag size={16} /> プラスワン・アイテム
            </h3>
            <p className="font-bold text-xl mb-1">
              {recommendation.suggestion}
            </p>
            <p className="text-xs text-indigo-300">
              今のコーデに合わせると、一気に垢抜けます。
            </p>
          </div>
        </div>
      ) : (
        <div className="text-center py-20 text-gray-400">
          まだ提案がありません
        </div>
      )}
    </div>
  );

  const ClosetScreen = () => (
    <div className="p-5 pb-24 min-h-screen bg-gray-50">
      <header className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">My Closet</h1>
        {/* 修正：inputタグでスマホカメラを直接起動させる */}
        <label className="bg-black text-white p-3 rounded-full shadow-lg hover:scale-105 transition-transform cursor-pointer">
          <Camera size={24} />
          <input
            type="file"
            accept="image/*"
            capture="environment" // スマホで背面カメラを優先起動
            className="hidden"
            onChange={handleFileChange}
          />
        </label>
      </header>
      <div className="grid grid-cols-2 gap-4">
        {closet.map((item) => (
          <div
            key={item.id}
            className="bg-white p-4 rounded-3xl shadow-sm flex flex-col items-center relative border border-gray-100"
          >
            <div className="bg-gray-50 w-full aspect-square rounded-2xl mb-3 flex items-center justify-center text-gray-300 overflow-hidden relative">
              {item.image ? (
                <img
                  src={item.image}
                  className="w-full h-full object-cover"
                  alt={item.name}
                />
              ) : item.category === 'tops' ? (
                <Shirt size={48} />
              ) : item.category === 'outer' ? (
                <div className="text-4xl">🧥</div>
              ) : (
                <div className="text-4xl">👖</div>
              )}
            </div>
            <h3 className="font-bold text-gray-700 text-sm text-center line-clamp-1">
              {item.name}
            </h3>
            <div className="flex gap-1 mt-2">
              <span className="text-[10px] bg-gray-100 px-2 py-1 rounded-full text-gray-500">
                {item.style}
              </span>
              <span className="text-[10px] bg-pink-50 px-2 py-1 rounded-full text-pink-500">
                {item.warmth >= 4 ? '暖' : '涼'}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* カメラモードがアクティブなときのオーバーレイ */}
      {cameraMode !== 'closed' && (
        <div className="fixed inset-0 bg-black/90 z-50 flex flex-col items-center justify-center p-6">
          {cameraMode === 'analyzing' && (
            <div className="text-white flex flex-col items-center">
              <div className="w-48 h-64 bg-gray-800 rounded-2xl mb-6 overflow-hidden relative border border-white/20">
                {capturedImage && (
                  <img
                    src={capturedImage}
                    className="w-full h-full object-cover opacity-50"
                  />
                )}
                <div className="absolute inset-0 flex items-center justify-center">
                  <Scan size={48} className="animate-pulse text-pink-500" />
                </div>
                <div className="absolute top-0 left-0 w-full h-1 bg-pink-500 animate-scan"></div>
              </div>
              <h3 className="text-xl font-bold mb-2">AI解析中...</h3>
              <p className="text-gray-400 text-sm">
                画像から特徴を抽出しています
              </p>
            </div>
          )}
          {cameraMode === 'result' && analyzedItem && (
            <div className="bg-white w-full max-w-sm rounded-3xl p-6 animate-slide-up flex flex-col relative max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-center mb-4">
                <div className="w-12 h-1 bg-gray-200 rounded-full"></div>
              </div>

              <div className="text-center mb-4">
                <div className="w-32 h-32 bg-gray-100 mx-auto rounded-2xl flex items-center justify-center mb-3 relative overflow-hidden border border-gray-200">
                  {capturedImage ? (
                    <img
                      src={capturedImage}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Scan className="text-gray-300" size={48} />
                  )}
                  <div className="absolute bottom-0 inset-x-0 bg-green-500 text-white text-[10px] font-bold py-1">
                    AI DETECTED
                  </div>
                </div>
                <h3 className="text-xl font-bold text-gray-800">
                  {analyzedItem.name}
                </h3>
                <p className="text-green-500 text-xs font-bold flex items-center justify-center gap-1">
                  <Check size={12} /> 認識成功
                </p>
              </div>

              <div className="bg-gray-50 p-4 rounded-2xl space-y-2 mb-4 text-sm">
                <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                  <span className="text-xs font-bold text-gray-400">
                    カテゴリ
                  </span>
                  <span className="font-bold text-gray-800">
                    {analyzedItem.category}
                  </span>
                </div>
                <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                  <span className="text-xs font-bold text-gray-400">
                    スタイル
                  </span>
                  <span className="font-bold text-gray-800">
                    {analyzedItem.style}
                  </span>
                </div>
                <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                  <span className="text-xs font-bold text-gray-400">色</span>
                  <span className="font-bold text-gray-800">
                    {analyzedItem.color}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-gray-400">
                    暖かさ
                  </span>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <div
                        key={i}
                        className={`w-2 h-4 rounded-full ${
                          i <= analyzedItem.warmth
                            ? 'bg-pink-500'
                            : 'bg-gray-200'
                        }`}
                      ></div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <button
                  onClick={saveAnalyzedItem}
                  className="w-full bg-black text-white py-3 rounded-xl font-bold shadow-lg flex items-center justify-center gap-2"
                >
                  <Check size={18} /> クローゼットに追加
                </button>
                <button
                  onClick={() => {
                    setCameraMode('closed');
                    setCapturedImage(null);
                  }}
                  className="text-gray-400 text-xs font-bold py-2"
                >
                  キャンセル
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );

  const ProfileScreen = () => (
    <div className="p-5 pb-24 min-h-screen bg-white">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">
        プロフィール設定
      </h1>

      <div className="space-y-6">
        <div className="space-y-2">
          <label className="font-bold text-gray-700">骨格タイプ</label>
          <div className="grid grid-cols-3 gap-2">
            {BONE_TYPES.map((type) => (
              <button
                key={type}
                onClick={() => setProfile({ ...profile, boneType: type })}
                className={`p-2 rounded-lg border text-sm transition-all ${
                  profile.boneType === type
                    ? 'bg-black text-white border-black'
                    : 'border-gray-200 bg-white text-gray-600'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <label className="font-bold text-gray-700">パーソナルカラー</label>
          <div className="grid grid-cols-2 gap-2">
            {PERSONAL_COLORS.map((color) => (
              <button
                key={color}
                onClick={() => setProfile({ ...profile, personalColor: color })}
                className={`p-2 rounded-lg border text-sm transition-all ${
                  profile.personalColor === color
                    ? 'bg-black text-white border-black'
                    : 'border-gray-200 bg-white text-gray-600'
                }`}
              >
                {color}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <label className="font-bold text-gray-700">好みのスタイル</label>
          <select
            className="w-full p-3 bg-gray-50 rounded-xl border border-gray-200"
            value={profile.favoriteStyle}
            onChange={(e) =>
              setProfile({ ...profile, favoriteStyle: e.target.value })
            }
          >
            {STYLES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="p-4 bg-pink-50 rounded-xl mt-8 border border-pink-100">
          <h3 className="font-bold text-pink-800 mb-1 text-sm">💡 ポイント</h3>
          <p className="text-xs text-pink-600">
            設定を変更すると、AI提案の精度が上がります。特に骨格タイプは重要です！
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="font-sans text-gray-800 max-w-md mx-auto bg-white shadow-2xl min-h-screen overflow-hidden relative">
      {activeTab === 'home' && <HomeScreen />}
      {activeTab === 'result' && <ResultScreen />}
      {activeTab === 'closet' && <ClosetScreen />}
      {activeTab === 'profile' && <ProfileScreen />}
      <TabBar />
    </div>
  );
}
