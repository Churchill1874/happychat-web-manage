// 目标路径: src/services/vote.ts
import { request } from '@/utils/request';

// 投票选项（对应后端 VoteOption）
export interface VoteOptionType {
  id?: string; // 新增选项时为空
  voteId?: string;
  content: string;
  imagePath?: string;
  sort?: number;
  voteCount?: number;
}

// 投票（对应后端 VoteResp）
export interface VoteType {
  id: string;
  title: string;
  description?: string;
  coverImagePath?: string;
  multiSelect: boolean;
  deadline: string; // yyyy-MM-dd HH:mm:ss
  voterCount: number;
  viewCount: number;
  commentsCount: number;
  isTop: boolean;
  status: boolean;
  ended: boolean;
  options: VoteOptionType[];
  createTime: string;
  createName?: string;
  updateTime?: string;
  updateName?: string;
}

export async function votePage(params: { current?: number; pageSize?: number; [key: string]: any }) {
  const { current, pageSize, ...req } = params;
  return request('/api/manage/vote/queryPage', {
    method: 'POST',
    data: {
      pageNum: current,
      pageSize,
      ...req,
    },
  });
}

export async function getVoteDetail(param: { id: string }) {
  return request<VoteType>('/api/manage/vote/findById', {
    method: 'POST',
    data: { id: param.id },
  });
}

export async function addVote(data: { [key: string]: any }) {
  return request('/api/manage/vote/add', { method: 'POST', data });
}

export async function updateVote(data: { [key: string]: any }) {
  return request('/api/manage/vote/update', { method: 'POST', data });
}

export async function deleteVote(param: { id: string }) {
  return request('/api/manage/vote/delete', { method: 'POST', data: param });
}

export async function sendVoteBotComments(param: { id: string; contentList: string[] }) {
  return request('/api/manage/vote/sendBotComments', { method: 'POST', data: param });
}

// 机器人随机投票：随机抽 机器人总数/2 ~ 机器人总数 个机器人投票，已投过的跳过
export async function sendVoteBotVotes(param: { id: string; immediate: boolean }) {
  return request<{ botTotal: number; selected: number; voted: number; skipped: number; immediate: boolean }>(
    '/api/manage/vote/sendBotVotes',
    { method: 'POST', data: param },
  );
}

// 阵营机器人账号
export interface CampBot {
  id: string;
  name: string;
  avatarPath?: string;
  city?: string;
  gender?: string;
}

export async function getCampBots() {
  return request<{ red: CampBot[]; blue: CampBot[] }>('/api/manage/vote/campBots', { method: 'POST', data: {} });
}

// 阵营评论延时任务
export interface CampCommentTask {
  id: string;
  voteId: string;
  playerId: string;
  playerName: string;
  campType: 0 | 1 | 2;
  content: string;
  executeTime: string;
  status: 0 | 1 | 2 | 3; // 0待发送 1已发送 2发送失败 3已取消
  sendTime?: string;
  failReason?: string;
  createTime: string;
  createName?: string;
}

// 阵营评论入延时队列：playerId 不传则在该阵营随机选，随机延时 10-1800 分钟后发送
export async function sendCampBotComment(param: { id: string; camp: 1 | 2; playerId?: string; content: string }) {
  return request<CampCommentTask>('/api/manage/vote/sendCampBotComment', { method: 'POST', data: param });
}

export async function getCampCommentTasks(param: { id: string }) {
  return request<CampCommentTask[]>('/api/manage/vote/campCommentTasks', { method: 'POST', data: param });
}

export async function cancelCampCommentTask(param: { id: string }) {
  return request('/api/manage/vote/cancelCampCommentTask', { method: 'POST', data: param });
}

// 计算百分比：票数 / 参与人数（多选时各项相加可能超过100%）
export function votePercent(count: number | undefined, voterCount: number | undefined): number {
  if (!voterCount || !count) return 0;
  return Math.round((count / voterCount) * 1000) / 10;
}
