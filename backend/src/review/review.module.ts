import { Module } from '@nestjs/common';
import { ReviewWorker } from './review.worker';
import { GithubService } from './github.service';
import { AiModule } from '../ai/ai.module';

@Module({
  imports: [AiModule],
  controllers: [ReviewWorker],
  providers: [GithubService],
})
export class ReviewModule {}
