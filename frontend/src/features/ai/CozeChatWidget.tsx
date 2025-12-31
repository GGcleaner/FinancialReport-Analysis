
import React, { useEffect } from 'react';

declare global {
  interface Window {
    CozeWebSDK?: {
      WebChatClient: new (config: any) => any;
    };
  }
}

interface CozeChatOriginalProps {
  enabled?: boolean;
}

const CozeChatOriginal: React.FC<CozeChatOriginalProps> = ({ enabled = true }) => {
  useEffect(() => {

    if (!enabled) {

      const existingButton = document.querySelector('.coze-web-sdk-asst-btn');
      const existingChat = document.querySelector('.coze-web-sdk-chat-app');
      if (existingButton) existingButton.remove();
      if (existingChat) existingChat.remove();
      return;
    }

    const style = document.createElement('style');
    style.textContent = `
      
      .coze-web-sdk-asst-btn {
        background: linear-gradient(135deg, #3b82f6, #8b5cf6) !important;
        border: 2px solid rgba(59, 130, 246, 0.3) !important;
        box-shadow: 0 4px 15px rgba(59, 130, 246, 0.3) !important;
        border-radius: 50% !important;
        width: 60px !important;
        height: 60px !important;
        transition: all 0.3s ease !important;
      }
      
      .coze-web-sdk-asst-btn:hover {
        background: linear-gradient(135deg, #2563eb, #7c3aed) !important;
        box-shadow: 0 6px 20px rgba(59, 130, 246, 0.5) !important;
        transform: scale(1.05) !important;
      }

      .coze-web-sdk-chat-app {
        border-radius: 12px !important;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5) !important;
        border: 1px solid rgba(59, 130, 246, 0.2) !important;
      }

      .coze-web-sdk-chat-app .coze-web-sdk-header {
        background: linear-gradient(135deg, #1e293b, #374151) !important;
        border-bottom: 1px solid rgba(59, 130, 246, 0.2) !important;
      }

      .coze-web-sdk-chat-app .coze-web-sdk-message-bot {
        background: linear-gradient(135deg, #3b82f6, #8b5cf6) !important;
        color: white !important;
      }
      
      .coze-web-sdk-chat-app .coze-web-sdk-message-user {
        background: linear-gradient(135deg, #1e293b, #374151) !important;
        color: white !important;
      }

      .coze-web-sdk-chat-app:not([style*="display: none"]) ~ .coze-web-sdk-asst-btn {
        opacity: 0 !important;
        visibility: hidden !important;
        pointer-events: none !important;
      }
    `;
    document.head.appendChild(style);

    const sdkScript = document.createElement('script');
    sdkScript.src = 'https://lf-cdn.coze.cn/obj/unpkg/flow-platform/chat-app-sdk/1.2.0-beta.19/libs/cn/index.js';
    sdkScript.async = true;

    sdkScript.onload = () => {
      if (window.CozeWebSDK) {
        try {
          new window.CozeWebSDK.WebChatClient({
            config: {
              type: 'bot',
              bot_id: '7537973732451860514',
              isIframe: true,
            },
            auth: {
              type: 'token',
              token: 'pat_GgaYpNekdPw95sNd2FlW74jbjmVmfCLTFwHN0b2JtbraHK4kLQnsqYi7aGwKu6Qm',
              onRefreshToken: async () => 'token'
            },
            userInfo: {
              id: 'user',
              url: 'https://s3.bmp.ovh/imgs/2025/08/23/6e917ea67f79b68d.png',
              nickname: 'User',
            },
            ui: {
              base: {
                icon: 'https://s3.bmp.ovh/imgs/2025/10/04/e2a30f54d6ea462e.png',
                layout: 'pc',
                lang: 'zh-CN',
                zIndex: 1000
              },
              header: {
                isShow: true,
                isNeedClose: true,
              },
              asstBtn: {
                isNeed: true
              },
              footer: {
                isShow: true,
                expressionText: 'Powered by 数析',
              },
              conversations: {
                isNeed: true,
              },
              chatBot: {
                title: '财报助手',
                uploadable: true,
                width: 390,
                isNeedAudio: false,
                isNeedFunctionCallMessage: false,
                isNeedAddNewConversation: true,
                isNeedQuote: true,
                feedback: {
                  isNeedFeedback: true,
                  feedbackPanel: {
                    title: '您对这个回答有什么看法？请告诉我们',
                    placeholder: '请详细描述您的问题...',
                  },
                },
              },
            },
          });

        } catch (error) {

        }
      }
    };

    sdkScript.onerror = () => {

    };

    document.head.appendChild(sdkScript);

    return () => {
      if (document.head.contains(sdkScript)) {
        document.head.removeChild(sdkScript);
      }
      if (document.head.contains(style)) {
        document.head.removeChild(style);
      }

      const cozeWidget = document.querySelector('.coze-web-sdk-chat-app');
      if (cozeWidget) {
        cozeWidget.remove();
      }

      const cozeButton = document.querySelector('.coze-web-sdk-asst-btn');
      if (cozeButton) {
        cozeButton.remove();
      }

      if (window.CozeWebSDK) {
        delete window.CozeWebSDK;
      }
    };
  }, [enabled]);

  return null;
};

export default CozeChatOriginal;
