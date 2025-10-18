import React from 'react';
import { Modal } from 'antd';
import { Worker, Viewer } from '@react-pdf-viewer/core';
import { defaultLayoutPlugin } from '@react-pdf-viewer/default-layout';
import '@react-pdf-viewer/core/lib/styles/index.css';
import '@react-pdf-viewer/default-layout/lib/styles/index.css';
import pdfWorker from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url';

export interface DocToView {
    uri: string;      // blob: or https:// URL
    fileName: string; // modal title
    fileType?: string; // e.g. 'pdf', 'jpg', 'png', etc.
}

interface AttachmentViewerProps {
    visible: boolean;
    doc: DocToView | null;
    onClose: () => void;
}

const AttachmentViewer: React.FC<AttachmentViewerProps> = ({ visible, doc, onClose }) => {
    if (!doc) return null;

    const fileType = doc.fileType?.toLowerCase() || 'pdf';

    const defaultLayoutPluginInstance = defaultLayoutPlugin();

    return (
        <Modal
            open={visible}
            onCancel={onClose}
            footer={null}
            title={doc.fileName}
            width="80%"
            style={{ top: 30 }}
            destroyOnClose
        >
            <div style={{ height: 'calc(100vh - 160px)', overflow: 'auto', maxHeight: '80vh' }}>
                {fileType === 'pdf' ? (
                    <Worker workerUrl={pdfWorker}>
                        <Viewer
                            fileUrl={doc.uri}
                            plugins={[defaultLayoutPluginInstance]}
                        />
                    </Worker>
                ) : fileType.match(/(jpg|jpeg|png|gif|bmp)/) ? (
                    <img
                        src={doc.uri}
                        alt={doc.fileName}
                        style={{ maxWidth: '100%', maxHeight: '100%' }}
                    />
                ) : (
                    <div>Cannot preview this file type</div>
                )}
            </div>
        </Modal>
    );
};

export default AttachmentViewer;
