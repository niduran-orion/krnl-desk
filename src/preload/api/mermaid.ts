import { ipcRenderer } from 'electron';

export const mermaidApi = {
    mermaid: {
        onValidate: (
            callback: (data: { requestId: string; code: string }) => void
        ) => {
            const subscription = (_event: any, data: any) => callback(data);
            ipcRenderer.on('krnl/mermaid/validate', subscription);
            return () => {
                ipcRenderer.removeListener('krnl/mermaid/validate', subscription);
            };
        },

        sendResult: (data: { requestId: string; result: any }) => {
            ipcRenderer.send('krnl/mermaid/validation-result', data);
        },
    },
};
