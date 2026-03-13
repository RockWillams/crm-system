// 电话网关客户端 (DAG1000-16)

import { phoneGatewayConfig, type OutboundCallRequest, type OutboundCallResponse, type CallCallbackEvent } from './config';

export class PhoneGatewayClient {
  private apiUrl: string;
  private apiKey: string;

  constructor() {
    this.apiUrl = phoneGatewayConfig.apiUrl;
    this.apiKey = phoneGatewayConfig.apiKey;
  }

  private async request<T>(
    endpoint: string,
    method: 'GET' | 'POST' | 'DELETE' = 'GET',
    body?: unknown
  ): Promise<T> {
    const url = `${this.apiUrl}${endpoint}`;
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (this.apiKey) {
      headers['Authorization'] = `Bearer ${this.apiKey}`;
    }

    const response = await fetch(url, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Phone gateway error: ${error}`);
    }

    return response.json();
  }

  /**
   * 发起外呼
   */
  async makeCall(params: OutboundCallRequest): Promise<OutboundCallResponse> {
    try {
      const response = await this.request<OutboundCallResponse>('/api/call/outbound', 'POST', {
        caller: params.callerNumber,
        callee: params.calleeNumber,
        call_id: params.callId,
        timeout: params.timeout || phoneGatewayConfig.timeout.call,
        record: params.record ?? true,
        callback: params.callbackUrl || phoneGatewayConfig.callbackUrl,
      });

      return response;
    } catch (error) {
      return {
        success: false,
        callId: params.callId,
        status: 'failed' as any,
        message: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * 挂断通话
   */
  async hangup(callId: string): Promise<{ success: boolean }> {
    return this.request('/api/call/hangup', 'POST', { call_id: callId });
  }

  /**
   * 查询通话状态
   */
  async getCallStatus(callId: string): Promise<{
    callId: string;
    status: string;
    duration?: number;
    recordingUrl?: string;
  }> {
    return this.request(`/api/call/status/${callId}`);
  }

  /**
   * 发送 DTMF
   */
  async sendDtmf(callId: string, digits: string): Promise<{ success: boolean }> {
    return this.request('/api/call/dtmf', 'POST', {
      call_id: callId,
      digits,
    });
  }

  /**
   * 获取网关状态
   */
  async getGatewayStatus(): Promise<{
    status: string;
    uptime: number;
    calls: number;
    channels: {
      total: number;
      active: number;
    };
  }> {
    return this.request('/api/status');
  }

  /**
   * 获取 SIP 账号列表
   */
  async getSipAccounts(): Promise<Array<{
    id: string;
    number: string;
    status: string;
    channels: number;
  }>> {
    return this.request('/api/sip/accounts');
  }

  /**
   * 批量外呼
   */
  async batchCall(params: {
    calls: Array<{
      calleeNumber: string;
      callId: string;
    }>;
    callerNumber: string;
    maxConcurrent?: number;
  }): Promise<{
    success: boolean;
    batchId: string;
    totalCalls: number;
  }> {
    return this.request('/api/call/batch', 'POST', {
      calls: params.calls.map((c) => ({
        callee: c.calleeNumber,
        call_id: c.callId,
      })),
      caller: params.callerNumber,
      max_concurrent: params.maxConcurrent || phoneGatewayConfig.maxConcurrent,
      callback: phoneGatewayConfig.callbackUrl,
    });
  }

  /**
   * 取消批量外呼
   */
  async cancelBatchCall(batchId: string): Promise<{ success: boolean }> {
    return this.request(`/api/call/batch/${batchId}`, 'DELETE');
  }
}

// 单例实例
export const phoneGateway = new PhoneGatewayClient();