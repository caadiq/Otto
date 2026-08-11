import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';

// 파일 경로의 sha256(hex)을 스트리밍으로 계산
export function sha256File(filePath) {
  return new Promise((resolve, reject) => {
    const hash = createHash('sha256');
    const stream = createReadStream(filePath);
    stream.on('error', reject);
    stream.on('data', (chunk) => hash.update(chunk));
    stream.on('end', () => resolve(hash.digest('hex')));
  });
}
