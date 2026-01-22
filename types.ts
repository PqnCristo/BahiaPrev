
export interface User {
  id: string;
  name: string;
  email: string;
  department: string;
  profilePicture: string;
  bannerUrl?: string;
}

export interface Comment {
  id: string;
  authorId: string;
  authorName: string;
  authorPicture: string;
  content: string;
  createdAt: number;
}

export interface Attachment {
  type: 'image' | 'file';
  url: string;
  name: string;
  mimeType: string;
  size: number;
}

export interface Post {
  id: string;
  authorId: string;
  authorName: string;
  authorDepartment: string;
  authorPicture: string;
  content: string;
  likes: string[]; // User IDs who liked
  comments: Comment[];
  attachments?: Attachment[];
  createdAt: number;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: 'pending' | 'in_progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
  startDate?: string;
  dueDate: string;
  creatorId: string;
  assignedToUserId?: string;
  assignedToDepartment?: string;
  createdAt: string;
}

export interface Department {
  id: string;
  name: string;
  manager: string;
  memberCount: number;
}

export interface Request {
  id: string;
  title: string;
  type: string;
  status: 'open' | 'closed';
  date: string;
}
