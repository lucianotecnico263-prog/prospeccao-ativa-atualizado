'use client';

import React, { useEffect, useState } from 'react';
import { 
  FileUp, 
  FileDown, 
  Trash2, 
  Share2, 
  UserPlus, 
  FolderPlus, 
  RefreshCw,
  FileEdit,
  Move
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import type { Activity } from '@/shared/types';

const actionIcons: Record<string, React.ReactNode> = {
  upload: <FileUp className="w-4 h-4 text-green-500" />,
  download: <FileDown className="w-4 h-4 text-blue-500" />,
  delete: <Trash2 className="w-4 h-4 text-red-500" />,
  share: <Share2 className="w-4 h-4 text-purple-500" />,
  permission_change: <UserPlus className="w-4 h-4 text-orange-500" />,
  create_folder: <FolderPlus className="w-4 h-4 text-yellow-500" />,
  rename: <FileEdit className="w-4 h-4 text-gray-500" />,
  move: <Move className="w-4 h-4 text-gray-500" />,
};

const actionLabels: Record<string, string> = {
  upload: 'Fez upload de um arquivo',
  download: 'Baixou um arquivo',
  delete: 'Excluiu um arquivo',
  share: 'Compartilhou um item',
  permission_change: 'Alterou permissões',
  create_folder: 'Criou uma pasta',
  rename: 'Renomeou um item',
  move: 'Moveu um item',
};

export function ActivityFeed() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchActivities = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/dashboard/activities?limit=20');
      const result = await response.json();
      if (result.success) {
        setActivities(result.data);
      }
    } catch (error) {
      console.error('Erro ao buscar atividades', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchActivities();
  }, []);

  if (isLoading && activities.length === 0) {
    return <div className="p-8 text-center text-gray-500">Carregando atividades...</div>;
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
      <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
        <h3 className="font-semibold text-gray-900 dark:text-gray-100">Atividade Recente</h3>
        <button 
          onClick={fetchActivities}
          className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>
      
      <div className="divide-y divide-gray-100 dark:divide-gray-700 max-h-[500px] overflow-y-auto">
        {activities.length === 0 ? (
          <div className="p-8 text-center text-gray-500">Nenhuma atividade registrada</div>
        ) : (
          activities.map((activity) => (
            <div key={activity.id} className="p-4 flex gap-3">
              <div className="mt-1 flex-shrink-0">
                {actionIcons[activity.action] || <RefreshCw className="w-4 h-4" />}
              </div>
              <div className="flex-1">
                <p className="text-sm text-gray-800 dark:text-gray-200">
                  <span className="font-medium">{actionLabels[activity.action] || activity.action}</span>
                </p>
                {activity.metadata && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {JSON.stringify(activity.metadata)}
                  </p>
                )}
                <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-1 uppercase">
                  {formatDistanceToNow(new Date(activity.timestamp), {
                    addSuffix: true,
                    locale: ptBR,
                  })}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
