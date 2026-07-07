# Módulo Video - Documentação

## Visão Geral

O módulo **Video** fornece uma solução completa para reprodução de vídeos na plataforma Prospecção Ativa. Implementa um player profissional com controles avançados, preparado para futuras integrações com Google Drive.

## Funcionalidades Implementadas

### Player de Vídeo

**Características:**
- Play / Pause
- Barra de progresso interativa
- Controle de volume (0-100%)
- Mute / Unmute
- Tela cheia
- Velocidade de reprodução (0.5x, 1x, 1.5x, 2x)
- Miniaturas
- Informações do vídeo
- Tratamento de erros
- Loading elegante
- Interface responsiva

**Uso:**
```typescript
import { VideoPlayer } from '@/modules/video';

export function MyComponent() {
  return (
    <VideoPlayer
      videoId="video_id"
      config={{
        autoplay: false,
        controls: true,
        playbackRates: [0.5, 1, 1.5, 2],
      }}
      onVideoLoaded={(video) => console.log('Vídeo carregado:', video)}
      onError={(error) => console.error('Erro:', error)}
    />
  );
}
```

### Informações do Vídeo

**Características:**
- Exibição de metadados
- Duração
- Resolução
- Tamanho do arquivo
- Data de criação
- Tipo MIME

**Uso:**
```typescript
import { VideoInfo } from '@/modules/video';

export function MyComponent() {
  return <VideoInfo />;
}
```

## Arquitetura

### Tipos

Todos os tipos específicos do módulo estão em `src/modules/video/types/index.ts`:

- `VideoFile`: Estrutura de arquivo de vídeo
- `VideoMetadata`: Metadados do vídeo
- `VideoPlayerState`: Estado do player
- `VideoPlayerControls`: Interface de controles
- `VideoSource`: Abstração de fonte de vídeo
- `VideoWatchHistory`: Histórico de visualização

### Serviços

#### VideoService (`src/modules/video/services/videoService.ts`)

Responsável por operações com vídeos:

```typescript
import { videoService } from '@/modules/video';

// Obter vídeo
await videoService.getVideo('video_id');

// Listar vídeos
await videoService.listVideos();

// Obter metadados
await videoService.getMetadata('video_id');

// Obter miniatura
await videoService.getThumbnail('video_id', timestamp);

// Adicionar ao histórico
await videoService.addToWatchHistory('video_id', 'user_id', currentTime, duration);

// Obter histórico
await videoService.getWatchHistory('user_id');
```

### Abstração para Google Drive

O serviço foi projetado com uma interface abstrata `IVideoSource` que permite diferentes implementações:

```typescript
interface IVideoSource {
  getVideo(id: string): Promise<VideoFile | null>;
  listVideos(): Promise<VideoFile[]>;
  getMetadata(id: string): Promise<VideoMetadata | null>;
  getThumbnail(id: string, timestamp?: number): Promise<VideoThumbnail | null>;
}
```

Isso permite que no futuro seja criada uma implementação `GoogleDriveVideoSource` sem alterar o código existente:

```typescript
// Futuro
const googleDriveSource = new GoogleDriveVideoSource();
videoService.setVideoSource(googleDriveSource);
```

### Hooks

#### useVideoStore

Gerencia o estado global do player:

```typescript
import { useVideoStore } from '@/modules/video';

const {
  currentVideo,
  playerState,
  setCurrentVideo,
  updatePlayerState,
} = useVideoStore();
```

#### useVideoControls

Fornece controles do player:

```typescript
import { useVideoControls } from '@/modules/video';

const controls = useVideoControls();
controls.play();
controls.pause();
controls.seek(30);
controls.setVolume(50);
controls.toggleMute();
controls.toggleFullscreen();
controls.setPlaybackRate(1.5);
```

#### Outros Hooks

- `useVideoPlayerState()`: Estado do player
- `useCurrentVideo()`: Vídeo atual
- `usePlaylist()`: Playlist
- `useWatchHistory()`: Histórico de visualização

## Estado Atual (Mocked)

**Importante:** A implementação atual usa dados em memória (mock). Não há persistência em banco de dados ou integração com Google Drive.

### Dados Armazenados em Memória

- Vídeos: `Map<videoId, VideoFile>`
- Histórico de visualização: `Map<historyId, VideoWatchHistory>`

### Limitações Atuais

- Dados são perdidos ao recarregar a página
- Sem autenticação real
- Sem integração com Google Drive
- Sem armazenamento real de vídeos
- Sem streaming adaptativo

## Próximas Sprints

### Sprint 3: Persistência e Backend

- [ ] Implementar API REST para vídeos
- [ ] Integração com banco de dados (Prisma)
- [ ] Autenticação real
- [ ] Validação no backend

### Sprint 4: Google Drive Integration

- [ ] Integração com Google Drive API
- [ ] Streaming de vídeos do Google Drive
- [ ] Conversão de formatos
- [ ] Caching de miniaturas

### Sprint 5: Recursos Avançados

- [ ] Legendas
- [ ] Capítulos
- [ ] Anotações
- [ ] Compartilhamento de timestamp

## Testando o Módulo

### Página de Demonstração

Acesse `/video` para ver o player em ação.

### Testes Manuais

1. **Play/Pause:**
   - Clique no botão Play
   - Clique em Pause
   - Observe a mudança de estado

2. **Barra de Progresso:**
   - Clique em diferentes pontos da barra
   - Observe o vídeo pular para aquele tempo

3. **Controle de Volume:**
   - Ajuste o slider de volume
   - Clique no ícone de volume para mutar

4. **Tela Cheia:**
   - Clique no ícone de tela cheia
   - Observe o player expandir

5. **Velocidade:**
   - Selecione diferentes velocidades
   - Observe a mudança na velocidade de reprodução

## Estrutura de Pastas

```
src/modules/video/
├── components/
│   ├── VideoPlayer.tsx
│   ├── VideoInfo.tsx
│   └── index.ts
├── hooks/
│   ├── useVideoPlayer.ts
│   └── index.ts
├── services/
│   ├── videoService.ts
│   └── index.ts
├── types/
│   └── index.ts
├── public.ts
└── index.ts
```

## Integração com Outros Módulos

O módulo Video segue o padrão de interface pública:

```typescript
// ✓ CORRETO: Importar apenas de public.ts
import {
  VideoPlayer,
  videoService,
  useVideoStore,
} from '@/modules/video/public';

// ✗ ERRADO: Importar implementações internas
import { useVideoStore } from '@/modules/video/hooks/useVideoPlayer';
```

## Troubleshooting

### Vídeo não reproduz
- Verifique se o `videoId` é válido
- Verifique se o arquivo de vídeo existe
- Verifique o console para mensagens de erro

### Controles não aparecem
- Verifique se `controls: true` está na config
- Verifique se o player tem tamanho suficiente

### Tela cheia não funciona
- Tela cheia pode ser bloqueada por navegadores em iframes
- Verifique as permissões do navegador

## Contato e Suporte

Para dúvidas ou problemas com o módulo Video, consulte a documentação de arquitetura em `docs/guides/MODULE_INTEGRATION.md`.
