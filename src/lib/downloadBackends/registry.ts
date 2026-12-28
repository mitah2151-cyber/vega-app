import type {DownloadSourceType} from '../zustand/downloadsStore';
import {hlsDownloadBackend} from './hlsBackend';
import {httpDownloadBackend} from './httpBackend';
import {torrentDownloadBackend} from './torrentBackend';
import {isAndroid7NoTorrentBuild} from '../appBuildConfig';
import type {DownloadBackendContext} from './types';
import type {DownloadBackend} from './types';

const torrentUnavailableBackend: DownloadBackend = {
  async start(_context: DownloadBackendContext): Promise<void> {
    throw new Error('P2P downloads are not available in this Android 7 TV build.');
  },
  async cancel(): Promise<void> {},
  async cleanup(): Promise<void> {},
};

const backends: Record<DownloadSourceType, DownloadBackend> = {
  http: httpDownloadBackend,
  hls: hlsDownloadBackend,
  torrent: isAndroid7NoTorrentBuild() ? torrentUnavailableBackend : torrentDownloadBackend,
};

export const getDownloadBackend = (
  sourceType: DownloadSourceType,
): DownloadBackend => backends[sourceType];
