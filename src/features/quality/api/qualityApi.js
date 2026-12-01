import { jobsApi } from '../../jobs/api/jobsApi'

export const qualityApi = {
  evaluate: (dataset, threshold) => jobsApi.transform(dataset, threshold),
}
