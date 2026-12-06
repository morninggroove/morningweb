
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "admins": {
                  Row: {
                    "created_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"articles": {
                  Row: {
                    "artist_id": string | null,"author": string,"body": string,"category": Database["public"]['Enums']["article_category"],"created_at": string,"hero_id": string | null,"id": string,"publish_at": string | null,"published_on": string,"slug": string,"status": Database["public"]['Enums']["pub_status"],"subtitle": string,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "artist_id"?: string | null,"author"?: string,"body"?: string,"category": Database["public"]['Enums']["article_category"],"created_at"?: string,"hero_id"?: string | null,"id"?: string,"publish_at"?: string | null,"published_on"?: string,"slug": string,"status"?: Database["public"]['Enums']["pub_status"],"subtitle"?: string,"title": string,"updated_at"?: string
                  }
                  Update: {
                    "artist_id"?: string | null,"author"?: string,"body"?: string,"category"?: Database["public"]['Enums']["article_category"],"created_at"?: string,"hero_id"?: string | null,"id"?: string,"publish_at"?: string | null,"published_on"?: string,"slug"?: string,"status"?: Database["public"]['Enums']["pub_status"],"subtitle"?: string,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "articles_artist_id_fkey"
      columns: ["artist_id"]
isOneToOne: false
      referencedRelation: "artists"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "articles_hero_id_fkey"
      columns: ["hero_id"]
isOneToOne: false
      referencedRelation: "media"
      referencedColumns: ["id"]
    }
                  ]
                },"artists": {
                  Row: {
                    "bio": string,"bio_short": string,"created_at": string,"genres": (string)[],"id": string,"instagram_url": string | null,"name": string,"origin": string,"portrait_id": string | null,"position": number,"publish_at": string | null,"slug": string,"soundcloud_url": string | null,"status": Database["public"]['Enums']["pub_status"],"updated_at": string,"youtube_url": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "bio"?: string,"bio_short"?: string,"created_at"?: string,"genres"?: (string)[],"id"?: string,"instagram_url"?: string | null,"name": string,"origin"?: string,"portrait_id"?: string | null,"position"?: number,"publish_at"?: string | null,"slug": string,"soundcloud_url"?: string | null,"status"?: Database["public"]['Enums']["pub_status"],"updated_at"?: string,"youtube_url"?: string | null
                  }
                  Update: {
                    "bio"?: string,"bio_short"?: string,"created_at"?: string,"genres"?: (string)[],"id"?: string,"instagram_url"?: string | null,"name"?: string,"origin"?: string,"portrait_id"?: string | null,"position"?: number,"publish_at"?: string | null,"slug"?: string,"soundcloud_url"?: string | null,"status"?: Database["public"]['Enums']["pub_status"],"updated_at"?: string,"youtube_url"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "artists_portrait_id_fkey"
      columns: ["portrait_id"]
isOneToOne: false
      referencedRelation: "media"
      referencedColumns: ["id"]
    }
                  ]
                },"bookings": {
                  Row: {
                    "artist_id": string | null,"artist_name": string,"budget": string,"company": string,"created_at": string,"email": string,"event_date": string,"event_type": Database["public"]['Enums']["booking_event_type"],"id": string,"info": string,"location": string,"musical_direction": string,"name": string,"phone": string,"status": Database["public"]['Enums']["booking_status"],"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "artist_id"?: string | null,"artist_name"?: string,"budget"?: string,"company": string,"created_at"?: string,"email": string,"event_date": string,"event_type": Database["public"]['Enums']["booking_event_type"],"id"?: string,"info"?: string,"location": string,"musical_direction": string,"name": string,"phone"?: string,"status"?: Database["public"]['Enums']["booking_status"],"updated_at"?: string
                  }
                  Update: {
                    "artist_id"?: string | null,"artist_name"?: string,"budget"?: string,"company"?: string,"created_at"?: string,"email"?: string,"event_date"?: string,"event_type"?: Database["public"]['Enums']["booking_event_type"],"id"?: string,"info"?: string,"location"?: string,"musical_direction"?: string,"name"?: string,"phone"?: string,"status"?: Database["public"]['Enums']["booking_status"],"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "bookings_artist_id_fkey"
      columns: ["artist_id"]
isOneToOne: false
      referencedRelation: "artists"
      referencedColumns: ["id"]
    }
                  ]
                },"event_artists": {
                  Row: {
                    "artist_id": string,"event_id": string,"position": number
                  }
                  ComputedFields: never
                  Insert: {
                    "artist_id": string,"event_id": string,"position"?: number
                  }
                  Update: {
                    "artist_id"?: string,"event_id"?: string,"position"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "event_artists_artist_id_fkey"
      columns: ["artist_id"]
isOneToOne: false
      referencedRelation: "artists"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "event_artists_event_id_fkey"
      columns: ["event_id"]
isOneToOne: false
      referencedRelation: "event_listing"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "event_artists_event_id_fkey"
      columns: ["event_id"]
isOneToOne: false
      referencedRelation: "events"
      referencedColumns: ["id"]
    }
                  ]
                },"event_media": {
                  Row: {
                    "event_id": string,"media_id": string,"position": number
                  }
                  ComputedFields: never
                  Insert: {
                    "event_id": string,"media_id": string,"position"?: number
                  }
                  Update: {
                    "event_id"?: string,"media_id"?: string,"position"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "event_media_event_id_fkey"
      columns: ["event_id"]
isOneToOne: false
      referencedRelation: "event_listing"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "event_media_event_id_fkey"
      columns: ["event_id"]
isOneToOne: false
      referencedRelation: "events"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "event_media_media_id_fkey"
      columns: ["media_id"]
isOneToOne: false
      referencedRelation: "media"
      referencedColumns: ["id"]
    }
                  ]
                },"events": {
                  Row: {
                    "created_at": string,"description": string,"ends_at": string | null,"id": string,"poster_id": string | null,"publish_at": string | null,"slug": string,"starts_at": string | null,"status": Database["public"]['Enums']["pub_status"],"ticket_url": string | null,"title": string,"updated_at": string,"venue": string,"venue_url": string | null,"video_url": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"description"?: string,"ends_at"?: string | null,"id"?: string,"poster_id"?: string | null,"publish_at"?: string | null,"slug": string,"starts_at"?: string | null,"status"?: Database["public"]['Enums']["pub_status"],"ticket_url"?: string | null,"title": string,"updated_at"?: string,"venue"?: string,"venue_url"?: string | null,"video_url"?: string | null
                  }
                  Update: {
                    "created_at"?: string,"description"?: string,"ends_at"?: string | null,"id"?: string,"poster_id"?: string | null,"publish_at"?: string | null,"slug"?: string,"starts_at"?: string | null,"status"?: Database["public"]['Enums']["pub_status"],"ticket_url"?: string | null,"title"?: string,"updated_at"?: string,"venue"?: string,"venue_url"?: string | null,"video_url"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "events_poster_id_fkey"
      columns: ["poster_id"]
isOneToOne: false
      referencedRelation: "media"
      referencedColumns: ["id"]
    }
                  ]
                },"media": {
                  Row: {
                    "alt": string,"created_at": string,"height": number | null,"id": string,"path": string,"width": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "alt"?: string,"created_at"?: string,"height"?: number | null,"id"?: string,"path": string,"width"?: number | null
                  }
                  Update: {
                    "alt"?: string,"created_at"?: string,"height"?: number | null,"id"?: string,"path"?: string,"width"?: number | null
                  }
                  Relationships: [
                    
                  ]
                },"messages": {
                  Row: {
                    "created_at": string,"email": string,"id": string,"message": string,"name": string,"purpose": Database["public"]['Enums']["message_purpose"],"status": Database["public"]['Enums']["inbox_status"]
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"email": string,"id"?: string,"message": string,"name": string,"purpose"?: Database["public"]['Enums']["message_purpose"],"status"?: Database["public"]['Enums']["inbox_status"]
                  }
                  Update: {
                    "created_at"?: string,"email"?: string,"id"?: string,"message"?: string,"name"?: string,"purpose"?: Database["public"]['Enums']["message_purpose"],"status"?: Database["public"]['Enums']["inbox_status"]
                  }
                  Relationships: [
                    
                  ]
                },"order_events": {
                  Row: {
                    "changed_by": string | null,"created_at": string,"from_status": Database["public"]['Enums']["order_status"] | null,"id": string,"order_id": string,"to_status": Database["public"]['Enums']["order_status"]
                  }
                  ComputedFields: never
                  Insert: {
                    "changed_by"?: string | null,"created_at"?: string,"from_status"?: Database["public"]['Enums']["order_status"] | null,"id"?: string,"order_id": string,"to_status": Database["public"]['Enums']["order_status"]
                  }
                  Update: {
                    "changed_by"?: string | null,"created_at"?: string,"from_status"?: Database["public"]['Enums']["order_status"] | null,"id"?: string,"order_id"?: string,"to_status"?: Database["public"]['Enums']["order_status"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "order_events_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    }
                  ]
                },"order_items": {
                  Row: {
                    "color": string,"id": string,"line_total_gel": number | null,"order_id": string,"product_id": string | null,"product_title": string,"qty": number,"size": string,"unit_price_gel": number,"variant_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "color"?: string,"id"?: string,"line_total_gel"?: never,"order_id": string,"product_id"?: string | null,"product_title": string,"qty": number,"size"?: string,"unit_price_gel": number,"variant_id"?: string | null
                  }
                  Update: {
                    "color"?: string,"id"?: string,"line_total_gel"?: never,"order_id"?: string,"product_id"?: string | null,"product_title"?: string,"qty"?: number,"size"?: string,"unit_price_gel"?: number,"variant_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "order_items_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "order_items_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "order_items_variant_id_fkey"
      columns: ["variant_id"]
isOneToOne: false
      referencedRelation: "product_variants"
      referencedColumns: ["id"]
    }
                  ]
                },"orders": {
                  Row: {
                    "address": string,"city": string,"country": string,"created_at": string,"email": string,"id": string,"name": string,"note": string,"number": number,"phone": string,"shipping_gel": number,"status": Database["public"]['Enums']["order_status"],"subtotal_gel": number,"total_gel": number | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "address": string,"city": string,"country": string,"created_at"?: string,"email": string,"id"?: string,"name": string,"note"?: string,"number"?: never,"phone": string,"shipping_gel"?: number,"status"?: Database["public"]['Enums']["order_status"],"subtotal_gel": number,"total_gel"?: never,"updated_at"?: string
                  }
                  Update: {
                    "address"?: string,"city"?: string,"country"?: string,"created_at"?: string,"email"?: string,"id"?: string,"name"?: string,"note"?: string,"number"?: never,"phone"?: string,"shipping_gel"?: number,"status"?: Database["public"]['Enums']["order_status"],"subtotal_gel"?: number,"total_gel"?: never,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"partners": {
                  Row: {
                    "created_at": string,"id": string,"logo_id": string | null,"name": string,"position": number,"updated_at": string,"url": string | null,"visible": boolean
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"logo_id"?: string | null,"name": string,"position"?: number,"updated_at"?: string,"url"?: string | null,"visible"?: boolean
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"logo_id"?: string | null,"name"?: string,"position"?: number,"updated_at"?: string,"url"?: string | null,"visible"?: boolean
                  }
                  Relationships: [
                    {
      foreignKeyName: "partners_logo_id_fkey"
      columns: ["logo_id"]
isOneToOne: false
      referencedRelation: "media"
      referencedColumns: ["id"]
    }
                  ]
                },"product_images": {
                  Row: {
                    "media_id": string,"position": number,"product_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "media_id": string,"position"?: number,"product_id": string
                  }
                  Update: {
                    "media_id"?: string,"position"?: number,"product_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "product_images_media_id_fkey"
      columns: ["media_id"]
isOneToOne: false
      referencedRelation: "media"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "product_images_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id"]
    }
                  ]
                },"product_variants": {
                  Row: {
                    "color": string,"id": string,"in_stock": boolean | null,"position": number,"product_id": string,"size": string,"sku": string | null,"stock": number
                  }
                  ComputedFields: never
                  Insert: {
                    "color"?: string,"id"?: string,"in_stock"?: never,"position"?: number,"product_id": string,"size"?: string,"sku"?: string | null,"stock"?: number
                  }
                  Update: {
                    "color"?: string,"id"?: string,"in_stock"?: never,"position"?: number,"product_id"?: string,"size"?: string,"sku"?: string | null,"stock"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "product_variants_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id"]
    }
                  ]
                },"products": {
                  Row: {
                    "body": string,"category": Database["public"]['Enums']["product_category"],"created_at": string,"id": string,"position": number,"price_gel": number,"publish_at": string | null,"slug": string,"status": Database["public"]['Enums']["pub_status"],"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "body"?: string,"category": Database["public"]['Enums']["product_category"],"created_at"?: string,"id"?: string,"position"?: number,"price_gel": number,"publish_at"?: string | null,"slug": string,"status"?: Database["public"]['Enums']["pub_status"],"title": string,"updated_at"?: string
                  }
                  Update: {
                    "body"?: string,"category"?: Database["public"]['Enums']["product_category"],"created_at"?: string,"id"?: string,"position"?: number,"price_gel"?: number,"publish_at"?: string | null,"slug"?: string,"status"?: Database["public"]['Enums']["pub_status"],"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"rate_limits": {
                  Row: {
                    "hits": number,"key": string,"window_start": string
                  }
                  ComputedFields: never
                  Insert: {
                    "hits"?: number,"key": string,"window_start"?: string
                  }
                  Update: {
                    "hits"?: number,"key"?: string,"window_start"?: string
                  }
                  Relationships: [
                    
                  ]
                },"site_settings": {
                  Row: {
                    "key": string,"updated_at": string,"value": NonNullable<Json>
                  }
                  ComputedFields: never
                  Insert: {
                    "key": string,"updated_at"?: string,"value"?: NonNullable<Json>
                  }
                  Update: {
                    "key"?: string,"updated_at"?: string,"value"?: NonNullable<Json>
                  }
                  Relationships: [
                    
                  ]
                },"subscribers": {
                  Row: {
                    "confirm_token": string,"confirmed_at": string | null,"created_at": string,"email": string,"id": string,"unsubscribed_at": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "confirm_token"?: string,"confirmed_at"?: string | null,"created_at"?: string,"email": string,"id"?: string,"unsubscribed_at"?: string | null
                  }
                  Update: {
                    "confirm_token"?: string,"confirmed_at"?: string | null,"created_at"?: string,"email"?: string,"id"?: string,"unsubscribed_at"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"ticket_types": {
                  Row: {
                    "capacity": number | null,"event_id": string,"external_url": string | null,"id": string,"name": string,"price_gel": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "capacity"?: number | null,"event_id": string,"external_url"?: string | null,"id"?: string,"name": string,"price_gel"?: number | null
                  }
                  Update: {
                    "capacity"?: number | null,"event_id"?: string,"external_url"?: string | null,"id"?: string,"name"?: string,"price_gel"?: number | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "ticket_types_event_id_fkey"
      columns: ["event_id"]
isOneToOne: false
      referencedRelation: "event_listing"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ticket_types_event_id_fkey"
      columns: ["event_id"]
isOneToOne: false
      referencedRelation: "events"
      referencedColumns: ["id"]
    }
                  ]
                },"tracks": {
                  Row: {
                    "artist_id": string | null,"artist_name": string,"cover_id": string | null,"created_at": string,"description": string,"duration_seconds": number | null,"event_id": string | null,"genre": string,"id": string,"kind": Database["public"]['Enums']["track_kind"],"publish_at": string | null,"recorded_on": string | null,"slug": string,"soundcloud_url": string | null,"status": Database["public"]['Enums']["pub_status"],"title": string,"updated_at": string,"youtube_url": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "artist_id"?: string | null,"artist_name"?: string,"cover_id"?: string | null,"created_at"?: string,"description"?: string,"duration_seconds"?: number | null,"event_id"?: string | null,"genre"?: string,"id"?: string,"kind"?: Database["public"]['Enums']["track_kind"],"publish_at"?: string | null,"recorded_on"?: string | null,"slug": string,"soundcloud_url"?: string | null,"status"?: Database["public"]['Enums']["pub_status"],"title": string,"updated_at"?: string,"youtube_url"?: string | null
                  }
                  Update: {
                    "artist_id"?: string | null,"artist_name"?: string,"cover_id"?: string | null,"created_at"?: string,"description"?: string,"duration_seconds"?: number | null,"event_id"?: string | null,"genre"?: string,"id"?: string,"kind"?: Database["public"]['Enums']["track_kind"],"publish_at"?: string | null,"recorded_on"?: string | null,"slug"?: string,"soundcloud_url"?: string | null,"status"?: Database["public"]['Enums']["pub_status"],"title"?: string,"updated_at"?: string,"youtube_url"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "tracks_artist_id_fkey"
      columns: ["artist_id"]
isOneToOne: false
      referencedRelation: "artists"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "tracks_cover_id_fkey"
      columns: ["cover_id"]
isOneToOne: false
      referencedRelation: "media"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "tracks_event_id_fkey"
      columns: ["event_id"]
isOneToOne: false
      referencedRelation: "event_listing"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "tracks_event_id_fkey"
      columns: ["event_id"]
isOneToOne: false
      referencedRelation: "events"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            "event_listing": {
                  Row: {
                    "created_at": string,"description": string,"ends_at": string | null,"id": string,"phase": string | null,"poster_id": string | null,"publish_at": string | null,"slug": string,"starts_at": string | null,"status": Database["public"]['Enums']["pub_status"],"ticket_url": string | null,"title": string,"updated_at": string,"venue": string,"venue_url": string | null,"video_url": string | null
                  }
                  ComputedFields: never
                  Insert: {
                           "created_at"?: string | null,"description"?: string | null,"ends_at"?: string | null,"id"?: string | null,"phase"?: never,"poster_id"?: string | null,"publish_at"?: string | null,"slug"?: string | null,"starts_at"?: string | null,"status"?: Database["public"]['Enums']["pub_status"] | null,"ticket_url"?: string | null,"title"?: string | null,"updated_at"?: string | null,"venue"?: string | null,"venue_url"?: string | null,"video_url"?: string | null
                         }
                        Update: {
                           "created_at"?: string | null,"description"?: string | null,"ends_at"?: string | null,"id"?: string | null,"phase"?: never,"poster_id"?: string | null,"publish_at"?: string | null,"slug"?: string | null,"starts_at"?: string | null,"status"?: Database["public"]['Enums']["pub_status"] | null,"ticket_url"?: string | null,"title"?: string | null,"updated_at"?: string | null,"venue"?: string | null,"venue_url"?: string | null,"video_url"?: string | null
                         }
                        Relationships: [
                    {
      foreignKeyName: "events_poster_id_fkey"
      columns: ["poster_id"]
isOneToOne: false
      referencedRelation: "media"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Functions: {
            "expire_order_requests":
{ Args: Record<PropertyKey, never>; Returns: number
                           },
"hit_rate_limit":
{ Args: { "p_key": string,"p_max": number,"p_window_seconds": number }; Returns: boolean
                           },
"is_admin":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"is_live":
{ Args: { "publish_at": string,"status": Database["public"]['Enums']["pub_status"] }; Returns: boolean
                           },
"place_order":
{ Args: { "p_customer": Json,"p_lines": Json }; Returns: {
              "order_id": string,"order_number": number,"total_gel": number
            }[]
                           },
"settings_value_ok":
{ Args: { "p_key": string,"p_value": Json }; Returns: boolean
                           }
          }
          Enums: {
            "article_category": "interview"|"artist_story"|"culture"|"photography"|"locations"|"report"|"opinion","booking_event_type": "club_night"|"festival"|"private"|"corporate"|"venue_programming"|"brand_activation","booking_status": "new"|"replied"|"confirmed"|"declined","inbox_status": "new"|"handled","message_purpose": "general"|"booking"|"venue"|"brand"|"media","order_status": "requested"|"confirmed"|"paid"|"fulfilled"|"cancelled","product_category": "tshirts"|"hoodies"|"caps"|"totes"|"limited"|"acc","pub_status": "draft"|"scheduled"|"published","track_kind": "session"|"set"|"live"|"guest"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            "article_category": ["interview", "artist_story", "culture", "photography", "locations", "report", "opinion"],"booking_event_type": ["club_night", "festival", "private", "corporate", "venue_programming", "brand_activation"],"booking_status": ["new", "replied", "confirmed", "declined"],"inbox_status": ["new", "handled"],"message_purpose": ["general", "booking", "venue", "brand", "media"],"order_status": ["requested", "confirmed", "paid", "fulfilled", "cancelled"],"product_category": ["tshirts", "hoodies", "caps", "totes", "limited", "acc"],"pub_status": ["draft", "scheduled", "published"],"track_kind": ["session", "set", "live", "guest"]
          }
        }
} as const
