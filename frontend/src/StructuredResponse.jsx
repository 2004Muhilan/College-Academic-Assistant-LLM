import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';

const CodeBlock = ({ text, language = "bash" }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div style={{ backgroundColor: '#1E1E1E', color: '#D4D4D4', borderRadius: '8px', fontFamily: 'Consolas, Monaco, "Courier New", monospace', marginBottom: '15px', border: '1px solid #333', overflow: 'hidden' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#2D2D2D', padding: '8px 15px', borderBottom: '1px solid #333', fontSize: '12px', color: '#B4B4B4' }}>
                <span style={{ fontWeight: '500' }}>{language}</span>
                <button onClick={handleCopy} style={{ display: 'flex', alignItems: 'center', gap: '5px', background: 'none', border: 'none', color: copied ? '#ffffffff' : '#B4B4B4', cursor: 'pointer', fontSize: '12px', transition: 'color 0.2s', padding: '0' }}>
                    {copied ? <Check size={14} /> : <Copy size={14} />}
                    {copied ? 'Copied!' : 'Copy'}
                </button>
            </div>
            <div style={{ padding: '15px', whiteSpace: 'pre-wrap', overflowX: 'auto', fontSize: '14px', lineHeight: '1.5' }}>
                {text}
            </div>
        </div>
    );
};

const renderTextWithFormatting = (text) => {
    if (typeof text !== 'string') return text;
    const codeParts = text.split(/(```[\s\S]*?```)/g);
    return codeParts.map((part, codeIdx) => {
        if (part.startsWith('```') && part.endsWith('```')) {
            const content = part.slice(3, -3);
            const firstNewline = content.indexOf('\n');
            let language = 'code';
            let codeText = content;
            if (firstNewline !== -1) {
                const possibleLang = content.slice(0, firstNewline).trim();
                if (possibleLang && !possibleLang.includes(' ')) {
                    language = possibleLang;
                    codeText = content.slice(firstNewline + 1);
                }
            }
            return <CodeBlock key={`code-${codeIdx}`} text={codeText.trim()} language={language} />;
        } else {
            const boldParts = part.split(/(\*\*.*?\*\*)/g);
            return boldParts.map((bPart, bIdx) => {
                if (bPart.startsWith('**') && bPart.endsWith('**') && bPart.length >= 4) {
                    return <strong key={`bold-${codeIdx}-${bIdx}`}>{bPart.slice(2, -2)}</strong>;
                }
                return <span key={`text-${codeIdx}-${bIdx}`}>{bPart}</span>;
            });
        }
    });
};

const StructuredResponse = ({ text }) => {
    if (!text) return null;
    const lines = text.split('\n');
    const elements = [];
    let currentKey = 0;
    
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;

        if (line.startsWith('TITLE:')) {
            elements.push(<h2 key={currentKey++} style={{ textAlign: 'center', color: '#000', margin: '20px 0' }}>{line.replace('TITLE:', '').trim()}</h2>);
        } else if (line.startsWith('SECTION:')) {
            elements.push(<h3 key={currentKey++} style={{ color: '#000', marginTop: '20px', marginBottom: '10px' }}>{line.replace('SECTION:', '').trim()}</h3>);
        } else if (line.startsWith('CONTENT:')) {
            let contentText = [];
            let j = i + 1;
            while (j < lines.length) {
                const nextLine = lines[j].trim();
                if (nextLine.startsWith('TITLE:') || nextLine.startsWith('SECTION:') || nextLine.startsWith('BULLETS:') || nextLine.startsWith('TABLE:') || nextLine.startsWith('BASH:')) break;
                if (nextLine) contentText.push(nextLine);
                j++;
            }
            i = j - 1;
            elements.push(<div key={currentKey++} style={{ lineHeight: '1.6', marginBottom: '15px', whiteSpace: 'pre-wrap' }}>{renderTextWithFormatting(contentText.join('\n'))}</div>);
        } else if (line.startsWith('BULLETS:')) {
            let bullets = [];
            let j = i + 1;
            while (j < lines.length) {
                const nextLine = lines[j].trim();
                if (nextLine.startsWith('TITLE:') || nextLine.startsWith('SECTION:') || nextLine.startsWith('CONTENT:') || nextLine.startsWith('TABLE:') || nextLine.startsWith('BASH:')) break;
                if (nextLine.startsWith('-')) bullets.push(nextLine.substring(1).trim());
                j++;
            }
            i = j - 1;
            elements.push(
                <ul key={currentKey++} style={{ paddingLeft: '30px', marginBottom: '15px', color: '#000', listStyleType: 'disc' }}>
                    {bullets.map((b, idx) => <li key={idx} style={{ marginBottom: '5px' }}>{renderTextWithFormatting(b)}</li>)}
                </ul>
            );
        } else if (line.startsWith('TABLE:')) {
            let j = i + 1;
            let tableData = [];
            let currentRowObj = null;
            while (j < lines.length) {
                const nextLine = lines[j].trim();
                if (nextLine.startsWith('TITLE:') || nextLine.startsWith('SECTION:') || nextLine.startsWith('CONTENT:') || nextLine.startsWith('BULLETS:') || nextLine.startsWith('BASH:')) break;
                if (nextLine.startsWith('Row:')) {
                    if (currentRowObj) tableData.push(currentRowObj);
                    currentRowObj = {};
                } else if (nextLine.includes(':')) {
                    const parts = nextLine.split(':');
                    const key = parts[0].trim();
                    const val = parts.slice(1).join(':').trim();
                    if (currentRowObj) currentRowObj[key] = val;
                }
                j++;
            }
            if (currentRowObj) tableData.push(currentRowObj);
            i = j - 1;
            if (tableData.length > 0) {
                elements.push(
                    <div key={currentKey++} style={{ overflowX: 'auto', marginBottom: '20px' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #444' }}>
                            <tbody>
                                {tableData.map((row, rIdx) => (
                                    <tr key={rIdx} style={{ borderBottom: '1px solid #444' }}>
                                        {Object.entries(row).map(([k, v], cIdx) => (
                                            <td key={cIdx} style={{ padding: '10px', verticalAlign: 'top' }}>
                                                <strong style={{ color: '#000' }}>{k}:</strong> <span style={{ color: '#333' }}>{v}</span>
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                );
            }
        } else if (line.startsWith('BASH:')) {
            let bashText = [];
            let j = i + 1;
            while (j < lines.length) {
                const nextLine = lines[j];
                const trimmedNext = nextLine.trim();
                if (trimmedNext.startsWith('TITLE:') || trimmedNext.startsWith('SECTION:') || trimmedNext.startsWith('CONTENT:') || trimmedNext.startsWith('BULLETS:') || trimmedNext.startsWith('TABLE:') || trimmedNext.startsWith('BASH:')) break;
                bashText.push(nextLine);
                j++;
            }
            i = j - 1;
            let joinedText = bashText.join('\n').replace(/^\n+|\n+$/g, '');
            elements.push(<CodeBlock key={currentKey++} text={joinedText} />);
        }
    }

    if (elements.length === 0) {
        return <div style={{ whiteSpace: 'pre-wrap' }}>{renderTextWithFormatting(text)}</div>;
    }

    return <div>{elements}</div>;
};

export default StructuredResponse;
