export type Engagement={views:number;likes:number;live:number;liked:boolean;adjusted:boolean;viewsAdjusted:boolean;likesAdjusted:boolean};
export const emptyEngagement:Engagement={views:0,likes:0,live:0,liked:false,adjusted:false,viewsAdjusted:false,likesAdjusted:false};
export type AdminEngagement={handle:string;name:string;published:boolean;actualViews:number;actualLikes:number;live:number;minViews:number;minLikes:number;displayViews:number;displayLikes:number};
export const MAX_COUNT=1_000_000_000;
export function validMinimum(value:unknown){return typeof value==="number"&&Number.isSafeInteger(value)&&value>=0&&value<=MAX_COUNT}
export function displayedCount(actual:number,minimum:number){return Math.max(actual,minimum)}
