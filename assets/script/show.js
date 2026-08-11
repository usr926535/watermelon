//注意区分
//show是预览
//create是生成
cc.Class({
    extends: cc.Component,

    properties: {
       block_show:{
          type:cc.Node,
          default:null
       },
       block_arr:{
          type:[cc.Prefab],
          default:[]
       },
       label_score:{
          type:cc.Label,
          default:null
       },
       boom:{
        type:cc.Prefab,
        default:null
       },
       layerOver:{
        type:cc.Node,
        default:null
       },
       audio_boom:{
        type:cc.AudioClip,
        default:null
       }

    },

    onLoad(){
      window.show=this
      this.init()
      this.setTouch()
      
      cc.director.getPhysicsManager().enabled = true;
    },

   init:function(){
      this.score_curr =0;
      this.is_over=false;
      this.bestScore=
      Number(cc.sys.localStorage.getItem('num_bestScore'))||0;
      this.label_score.string=this.score_curr 
     
      this.layerOver.active=false;
      this.label_score.string=this.score_curr
      this.can_create=true;// 状态锁，防止连点器
      this.block_random=1
      this.cleanAllBlocks()
      this.block_show.active=false;
      this.showBlock()
      
   },

   playSound:function(){
     cc.audioEngine.play(this.audio_boom, false, 1);
   },
    
    //屏幕
    setTouch:function(){
       this.node.on('touchstart', function (event) {
          
          var pos_touch=event.getLocation()
          pos_touch=this.node.convertToNodeSpaceAR(pos_touch);
          this.block_show.x=pos_touch.x
        }, this);

        this.node.on('touchmove', function (event) {
           var pos_touch=event.getLocation()
          pos_touch=this.node.convertToNodeSpaceAR(pos_touch);
          this.block_show.x=pos_touch.x
        }, this);

        this.node.on('touchend', function (event) {
        
          if(!this.can_create){
             return;
        }
         this.can_create=false;


          this.block_show.active=false;

          var pos_touch=event.getLocation()
          pos_touch=this.node.convertToNodeSpaceAR(pos_touch);
          pos_touch.y=530;//确保从530掉落
          this.createBlock(this.block_random,pos_touch,false)
          this.block_random=Math.floor(Math.random()*7)//0-6,再大没意思了
          
        }, this);

        this.node.on('touchcancel', function (event) {
          console.log('touchcancel');
        }, this);
        
    },
    

   showBlock:function(){

       this.can_create=false;
       this.block_show.active=true;
       this.block_show.setPosition(cc.v2(0,530))

          var children=this.block_show.children
          for(let i=0;i<children.length;i++)
          {
            if (children[i].name==this.block_random){
              children[i].active=true;
            }else{
              children[i].active=false;
            }
          }
          
          this.block_show.scale=0
          var act_1=cc.scaleTo(0.15,1)
          var act_2=cc.callFunc(function(){
            this.can_create=true;
          },this)


          var end=cc.sequence(act_1,act_2)

          this.block_show.runAction(end)
   },

    // 创建点 
    createBlock:function(i_type,pos_touch,can_scale){
         var node_block = cc.instantiate(this.block_arr[i_type])
         node_block.parent=this.node
         node_block.setPosition(pos_touch)
         var js_block=node_block.getComponent('block')
         js_block.init(i_type)
         if(!can_scale){

          this.scheduleOnce(function(){

            this.can_create=true;
            this.showBlock();

          },0.5);

}

         if(can_scale){
          node_block.scale=0.3
          var act_1= cc.scaleTo(0.3,1)
          node_block.runAction(act_1)
         }
    },

   createBoom:function(i_type,pos_block,block_wh){
         var node_boom=cc.instantiate(this.boom)
         node_boom.parent=this.node
         node_boom.scale=0
         node_boom.zIndex=3//数越大，图层越高，以免新水果挡住特效
         node_boom.width=block_wh
         node_boom.height=block_wh
         node_boom.setPosition(pos_block)
         if(i_type==0){
          node_boom.color=new cc.Color(126, 28, 111)
         }else if(i_type==1){
          node_boom.color=new cc.Color(255, 40, 64)
         }else if(i_type==2){
          node_boom.color=new cc.Color(254, 116, 6)
         }else if(i_type==3){
          node_boom.color=new cc.Color(255, 230, 22)
         }else if(i_type==4){
          node_boom.color=new cc.Color(94, 224, 33)
         }else if(i_type==5){
          node_boom.color=new cc.Color(230, 25, 51)
         }else if(i_type==6){
          node_boom.color=new cc.Color(247, 159, 100)
         }else if(i_type==7){
          node_boom.color=new cc.Color(255, 215, 40)
         }else if(i_type==8){
          node_boom.color=new cc.Color(206, 201, 189)
         }else if(i_type==9){
          node_boom.color=new cc.Color(248, 37, 79)
         }//特效颜色变化


         var act_1=cc.scaleTo(0.3,1)
         var act_2=cc.callFunc(function(){
         node_boom.removeFromParent();
        });
         var end=cc.sequence(act_1,act_2)
         node_boom.runAction(end)//特效从小放大，保持原图大小
   },

    //加分
    addScore:function(i_score){
         this.score_curr=this.score_curr+i_score
         this.label_score.string=this.score_curr

         if(this.score_curr>this.bestScore){
         this.bestScore=this.score_curr;

        //保存最高分
        cc.sys.localStorage.setItem(
            'num_bestScore',
            this.bestScore
        );

    } 
        },


    gameOver:function(){
          if(this.is_over){//防止重复触发
            return;
          }
          
          var f_timeLong=0
          this.is_over=true
          var children=this.node.children
          for(let i=0;i<children.length;i++){
            let block=children[i].getComponent('block')
            if(block){
              var f_time=0.1+0.015*i;
              if(f_timeLong<f_time){
                f_timeLong=f_time
              }   
              let node=children[i];
              let block_type=block.block_type;

              var act_1=cc.delayTime(f_time)
              var act_2=cc.callFunc(function(){
              let pos_block=node.getPosition();
              let block_wh=node.width;


                this.createBoom(
                    block_type,
                    pos_block,
                    block_wh
                );

                this.addScore(block_type);


                node.active=false;


            },this)
            var end=cc.sequence(act_1,act_2)
            children[i].runAction(end)
             

            }
          }
          
         this.scheduleOnce(function(){
            this.layerOver.active=true
            this.layerOver
            .getChildByName('score')
            .getComponent(cc.Label)
            .string=this.score_curr;


            this.layerOver
            .getChildByName('best_score')
            .getComponent(cc.Label)
            .string=this.bestScore;
         },f_time+0.15)

          
    } ,
     
     cleanAllBlocks:function(){
       var children=this.node.children
       for(let i=children.length-1;i>=0;i--){
            var js_block=children[i].getComponent('block')
            if(js_block){
              children[i].stopAllActions()//防止重开后上一轮结算还没炸完
              children[i].removeFromParent()
            }
       }
     }, 

     buttonCallBcak:function(){
       this.init()
     },

     update (dt){
      //console.log('update'+dt);
    },
});
