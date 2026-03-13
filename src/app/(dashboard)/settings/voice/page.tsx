'use client';

import { useState, useEffect } from 'react';
import { 
  Card, CardContent, CardHeader, CardTitle, CardDescription 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Cloud, Flame, CheckCircle2, XCircle, RefreshCw, 
  Play, Settings, TestTube, Volume2, MessageSquare, Phone
} from 'lucide-react';
import type { VoiceProvider, VoiceProviderConfig, ProviderStatus } from '@/lib/voice';

type Provider = 'volcano' | 'aliyun';

interface ConfigState {
  volcano: {
    accessKey: string;
    secretKey: string;
    asrAppId: string;
    ttsAppId: string;
    ttsVoice: string;
    llmApiKey: string;
    llmModel: string;
    callAppId: string;
    callNumber: string;
  };
  aliyun: {
    accessKeyId: string;
    accessKeySecret: string;
    asrAppKey: string;
    ttsAppKey: string;
    ttsVoice: string;
    llmApiKey: string;
    llmModel: string;
    callInstanceId: string;
    callNumber: string;
  };
}

const defaultConfig: ConfigState = {
  volcano: {
    accessKey: '',
    secretKey: '',
    asrAppId: '',
    ttsAppId: '',
    ttsVoice: 'BV001_streaming',
    llmApiKey: '',
    llmModel: 'doubao-pro-32k',
    callAppId: '',
    callNumber: '',
  },
  aliyun: {
    accessKeyId: '',
    accessKeySecret: '',
    asrAppKey: '',
    ttsAppKey: '',
    ttsVoice: 'xiaoyun',
    llmApiKey: '',
    llmModel: 'qwen-turbo',
    callInstanceId: '',
    callNumber: '',
  },
};

export default function VoiceConfigPage() {
  const [activeProvider, setActiveProvider] = useState<Provider>('volcano');
  const [config, setConfig] = useState<ConfigState>(defaultConfig);
  const [status, setStatus] = useState<Record<Provider, ProviderStatus>>({
    volcano: { asr: 'unknown', tts: 'unknown', llm: 'unknown', call: 'unknown' },
    aliyun: { asr: 'unknown', tts: 'unknown', llm: 'unknown', call: 'unknown' },
  });
  const [testing, setTesting] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // 加载配置
  useEffect(() => {
    loadConfig();
  }, []);

  const loadConfig = async () => {
    try {
      const res = await fetch('/api/voice/config');
      const data = await res.json();
      if (data.success) {
        setActiveProvider(data.activeProvider || 'volcano');
        // 更新配置状态
      }
    } catch (error) {
      console.error('加载配置失败:', error);
    }
  };

  const saveConfig = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/voice/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: activeProvider,
          config: config[activeProvider],
        }),
      });
      const data = await res.json();
      if (data.success) {
        alert('保存成功！');
      } else {
        alert('保存失败: ' + data.error);
      }
    } catch (error) {
      console.error('保存配置失败:', error);
      alert('保存失败');
    } finally {
      setSaving(false);
    }
  };

  const setActive = async (provider: Provider) => {
    try {
      const res = await fetch('/api/voice/config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider }),
      });
      const data = await res.json();
      if (data.success) {
        setActiveProvider(provider);
      }
    } catch (error) {
      console.error('设置活跃服务商失败:', error);
    }
  };

  const testService = async (testType: 'asr' | 'tts' | 'llm' | 'call') => {
    setTesting(testType);
    try {
      const res = await fetch('/api/voice/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider: activeProvider, testType }),
      });
      const data = await res.json();
      if (data.success) {
        setStatus(prev => ({
          ...prev,
          [activeProvider]: {
            ...prev[activeProvider],
            [testType]: data.data.success ? 'online' : 'error',
          },
        }));
        alert(data.data.message);
      } else {
        alert('测试失败: ' + data.error);
      }
    } catch (error) {
      console.error('测试失败:', error);
      alert('测试失败');
    } finally {
      setTesting(null);
    }
  };

  const getStatusIcon = (s: string) => {
    switch (s) {
      case 'online':
        return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'error':
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <div className="w-4 h-4 rounded-full bg-gray-300" />;
    }
  };

  const updateConfig = (provider: Provider, field: string, value: string) => {
    setConfig(prev => ({
      ...prev,
      [provider]: { ...prev[provider], [field]: value },
    }));
  };

  return (
    <div className="space-y-6 p-6">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">语音服务商配置</h1>
          <p className="text-muted-foreground mt-1">
            配置火山引擎或阿里云的实时语音服务
          </p>
        </div>
      </div>

      {/* 服务商选择卡片 */}
      <div className="grid grid-cols-2 gap-6">
        {/* 火山引擎 */}
        <Card 
          className={`cursor-pointer transition-all ${
            activeProvider === 'volcano' 
              ? 'ring-2 ring-orange-500 bg-orange-50/50' 
              : 'hover:shadow-md'
          }`}
          onClick={() => setActiveProvider('volcano')}
        >
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center">
                  <Flame className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold">火山引擎</h3>
                  <p className="text-sm text-muted-foreground">字节跳动旗下云服务平台</p>
                </div>
              </div>
              {activeProvider === 'volcano' && (
                <CheckCircle2 className="w-6 h-6 text-orange-500" />
              )}
            </div>
            
            {/* 服务状态 */}
            <div className="mt-4 grid grid-cols-4 gap-3">
              {[
                { key: 'asr', label: 'ASR', icon: Volume2 },
                { key: 'tts', label: 'TTS', icon: MessageSquare },
                { key: 'llm', label: 'LLM', icon: MessageSquare },
                { key: 'call', label: '外呼', icon: Phone },
              ].map(({ key, label, icon: Icon }) => (
                <div key={key} className="flex items-center gap-2 p-2 rounded-lg bg-white/50">
                  {getStatusIcon(status.volcano[key as keyof ProviderStatus])}
                  <span className="text-xs text-muted-foreground">{label}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* 阿里云 */}
        <Card 
          className={`cursor-pointer transition-all ${
            activeProvider === 'aliyun' 
              ? 'ring-2 ring-orange-500 bg-orange-50/50' 
              : 'hover:shadow-md'
          }`}
          onClick={() => setActiveProvider('aliyun')}
        >
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center">
                  <Cloud className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold">阿里云</h3>
                  <p className="text-sm text-muted-foreground">智能语音交互 & 通义千问</p>
                </div>
              </div>
              {activeProvider === 'aliyun' && (
                <CheckCircle2 className="w-6 h-6 text-orange-500" />
              )}
            </div>
            
            {/* 服务状态 */}
            <div className="mt-4 grid grid-cols-4 gap-3">
              {[
                { key: 'asr', label: 'ASR', icon: Volume2 },
                { key: 'tts', label: 'TTS', icon: MessageSquare },
                { key: 'llm', label: 'LLM', icon: MessageSquare },
                { key: 'call', label: '外呼', icon: Phone },
              ].map(({ key, label }) => (
                <div key={key} className="flex items-center gap-2 p-2 rounded-lg bg-white/50">
                  {getStatusIcon(status.aliyun[key as keyof ProviderStatus])}
                  <span className="text-xs text-muted-foreground">{label}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 配置表单 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            {activeProvider === 'volcano' ? '火山引擎' : '阿里云'} 配置
          </CardTitle>
          <CardDescription>
            请填写 {activeProvider === 'volcano' ? '火山引擎' : '阿里云'} 的 API 密钥和配置信息
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {activeProvider === 'volcano' ? (
            /* 火山引擎配置 */
            <>
              {/* 基础配置 */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Access Key *</label>
                  <Input
                    placeholder="火山引擎 AccessKey"
                    value={config.volcano.accessKey}
                    onChange={(e) => updateConfig('volcano', 'accessKey', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Secret Key *</label>
                  <Input
                    type="password"
                    placeholder="火山引擎 SecretKey"
                    value={config.volcano.secretKey}
                    onChange={(e) => updateConfig('volcano', 'secretKey', e.target.value)}
                  />
                </div>
              </div>

              {/* ASR 配置 */}
              <div className="p-4 rounded-xl bg-muted/50 space-y-4">
                <h4 className="font-medium flex items-center gap-2">
                  <Volume2 className="w-4 h-4" />
                  语音识别 (ASR)
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm text-muted-foreground">ASR App ID *</label>
                    <Input
                      placeholder="语音识别应用ID"
                      value={config.volcano.asrAppId}
                      onChange={(e) => updateConfig('volcano', 'asrAppId', e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* TTS 配置 */}
              <div className="p-4 rounded-xl bg-muted/50 space-y-4">
                <h4 className="font-medium flex items-center gap-2">
                  <MessageSquare className="w-4 h-4" />
                  语音合成 (TTS)
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm text-muted-foreground">TTS App ID *</label>
                    <Input
                      placeholder="语音合成应用ID"
                      value={config.volcano.ttsAppId}
                      onChange={(e) => updateConfig('volcano', 'ttsAppId', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm text-muted-foreground">音色</label>
                    <Input
                      placeholder="BV001_streaming"
                      value={config.volcano.ttsVoice}
                      onChange={(e) => updateConfig('volcano', 'ttsVoice', e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* LLM 配置 */}
              <div className="p-4 rounded-xl bg-muted/50 space-y-4">
                <h4 className="font-medium flex items-center gap-2">
                  <MessageSquare className="w-4 h-4" />
                  豆包大模型 (LLM)
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm text-muted-foreground">API Key *</label>
                    <Input
                      type="password"
                      placeholder="豆包 API Key"
                      value={config.volcano.llmApiKey}
                      onChange={(e) => updateConfig('volcano', 'llmApiKey', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm text-muted-foreground">模型</label>
                    <Input
                      placeholder="doubao-pro-32k"
                      value={config.volcano.llmModel}
                      onChange={(e) => updateConfig('volcano', 'llmModel', e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* 外呼配置 */}
              <div className="p-4 rounded-xl bg-muted/50 space-y-4">
                <h4 className="font-medium flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  云通信外呼
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm text-muted-foreground">Call App ID</label>
                    <Input
                      placeholder="云通信应用ID"
                      value={config.volcano.callAppId}
                      onChange={(e) => updateConfig('volcano', 'callAppId', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm text-muted-foreground">外呼号码</label>
                    <Input
                      placeholder="400-123-4567"
                      value={config.volcano.callNumber}
                      onChange={(e) => updateConfig('volcano', 'callNumber', e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </>
          ) : (
            /* 阿里云配置 */
            <>
              {/* 基础配置 */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Access Key ID *</label>
                  <Input
                    placeholder="阿里云 AccessKeyID"
                    value={config.aliyun.accessKeyId}
                    onChange={(e) => updateConfig('aliyun', 'accessKeyId', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Access Key Secret *</label>
                  <Input
                    type="password"
                    placeholder="阿里云 AccessKeySecret"
                    value={config.aliyun.accessKeySecret}
                    onChange={(e) => updateConfig('aliyun', 'accessKeySecret', e.target.value)}
                  />
                </div>
              </div>

              {/* ASR 配置 */}
              <div className="p-4 rounded-xl bg-muted/50 space-y-4">
                <h4 className="font-medium flex items-center gap-2">
                  <Volume2 className="w-4 h-4" />
                  语音识别 (ASR)
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm text-muted-foreground">ASR App Key *</label>
                    <Input
                      placeholder="智能语音交互 AppKey"
                      value={config.aliyun.asrAppKey}
                      onChange={(e) => updateConfig('aliyun', 'asrAppKey', e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* TTS 配置 */}
              <div className="p-4 rounded-xl bg-muted/50 space-y-4">
                <h4 className="font-medium flex items-center gap-2">
                  <MessageSquare className="w-4 h-4" />
                  语音合成 (TTS)
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm text-muted-foreground">TTS App Key *</label>
                    <Input
                      placeholder="智能语音交互 AppKey"
                      value={config.aliyun.ttsAppKey}
                      onChange={(e) => updateConfig('aliyun', 'ttsAppKey', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm text-muted-foreground">音色</label>
                    <Input
                      placeholder="xiaoyun"
                      value={config.aliyun.ttsVoice}
                      onChange={(e) => updateConfig('aliyun', 'ttsVoice', e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* LLM 配置 */}
              <div className="p-4 rounded-xl bg-muted/50 space-y-4">
                <h4 className="font-medium flex items-center gap-2">
                  <MessageSquare className="w-4 h-4" />
                  通义千问 (LLM)
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm text-muted-foreground">API Key *</label>
                    <Input
                      type="password"
                      placeholder="DashScope API Key"
                      value={config.aliyun.llmApiKey}
                      onChange={(e) => updateConfig('aliyun', 'llmApiKey', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm text-muted-foreground">模型</label>
                    <Input
                      placeholder="qwen-turbo"
                      value={config.aliyun.llmModel}
                      onChange={(e) => updateConfig('aliyun', 'llmModel', e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* 外呼配置 */}
              <div className="p-4 rounded-xl bg-muted/50 space-y-4">
                <h4 className="font-medium flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  云呼叫中心
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm text-muted-foreground">实例 ID</label>
                    <Input
                      placeholder="云呼叫中心实例ID"
                      value={config.aliyun.callInstanceId}
                      onChange={(e) => updateConfig('aliyun', 'callInstanceId', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm text-muted-foreground">外呼号码</label>
                    <Input
                      placeholder="400-123-4567"
                      value={config.aliyun.callNumber}
                      onChange={(e) => updateConfig('aliyun', 'callNumber', e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </>
          )}

          {/* 操作按钮 */}
          <div className="flex items-center justify-between pt-4 border-t">
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => testService('asr')}
                disabled={testing !== null}
              >
                {testing === 'asr' ? (
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <TestTube className="w-4 h-4 mr-2" />
                )}
                测试 ASR
              </Button>
              <Button
                variant="outline"
                onClick={() => testService('tts')}
                disabled={testing !== null}
              >
                {testing === 'tts' ? (
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <TestTube className="w-4 h-4 mr-2" />
                )}
                测试 TTS
              </Button>
              <Button
                variant="outline"
                onClick={() => testService('llm')}
                disabled={testing !== null}
              >
                {testing === 'llm' ? (
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <TestTube className="w-4 h-4 mr-2" />
                )}
                测试 LLM
              </Button>
            </div>
            <Button onClick={saveConfig} disabled={saving}>
              {saving ? (
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Play className="w-4 h-4 mr-2" />
              )}
              保存配置
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}